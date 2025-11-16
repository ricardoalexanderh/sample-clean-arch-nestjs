import { ClickAction } from '@Application/common/enums/click-action.enum';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as firebase from 'firebase-admin';
import { Message } from 'firebase-admin/lib/messaging/messaging-api';

@Injectable()
export class FirebasePushNotificationService
  implements PushNotificationService
{
  constructor(
    private readonly configService: ConfigService,
    private readonly prismaRepository: PrismaRepository,
  ) {}

  async sendNotification(
    userId: number,
    body: string,
    title?: string,
    payload?: { clickAction: ClickAction; [key: string]: any },
  ): Promise<void> {
    try {
      const isFirebaseActive = this.configService.get<boolean>(
        'firebase.active',
      );
      if (!isFirebaseActive) {
        Logger.log('Firebase is not active, skipping push notification');
        return;
      }

      const tokens = await this.prismaRepository.userFcmTokenEntity.findMany({
        where: { userId: userId, isActive: true },
      });

      if (tokens.length === 0) {
        Logger.log(`No FCM tokens found for userId: ${userId}`);
        return;
      }

      tokens.forEach((token) => {
        if (!token.fcmToken || token.fcmToken.trim() === '') {
          Logger.log(`Empty FCM token for userId: ${userId}`);
          return;
        }

        const message: Message = {
          token: token.fcmToken,
          notification: { body, title },
          data: payload,
        };

        firebase
          .messaging()
          .send(message)
          .then((response) => {
            Logger.log('Successfully sent push notification:', response);
          })
          .catch((error) => {
            Logger.log('Error sending push notification:', error);
          });
      });
    } catch (error) {
      Logger.log('Error in sendNotification:', error);
    }
  }
}

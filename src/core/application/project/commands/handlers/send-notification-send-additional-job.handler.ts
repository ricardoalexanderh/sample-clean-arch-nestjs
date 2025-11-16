import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationSendAdditionalJobCommand } from '../impl/send-notification-send-additional-job.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationSendAdditionalJobCommand)
export class SendNotificationSendAdditionalJobHandler
  implements ICommandHandler<SendNotificationSendAdditionalJobCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationSendAdditionalJobCommand) {
    try {
      const { userId, projectId, projectName, proName } =
        command.sendNotificationSendAdditionalJobCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `${proName} mengajukan penambahan pekerjaan pada proyek ${projectName}`;
      const title = 'Penambahan Kerja';
      await this.pushNotificationService.sendNotification(
        userId,
        bodyMessage,
        title,
        {
          clickAction: ClickAction.HOME,
        },
      );
      await this.prismaRepository.notificationEntity.create({
        data: {
          title,
          description: bodyMessage,
          forUserId: userId,
          projectId: projectId,
        },
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

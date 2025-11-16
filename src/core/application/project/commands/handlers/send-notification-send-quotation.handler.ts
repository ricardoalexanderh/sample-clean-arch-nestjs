import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationSendQuotationCommand } from '../impl/send-notification-send-quotation.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationSendQuotationCommand)
export class SendNotificationSendQuotationHandler
  implements ICommandHandler<SendNotificationSendQuotationCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationSendQuotationCommand) {
    try {
      const { userId, projectId, projectName, proName } =
        command.sendNotificationSendQuotationCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Ada penawaran baru untuk proyek ${projectName} dari ${proName}`;
      const title = 'Penawaran Proyek Baru';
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

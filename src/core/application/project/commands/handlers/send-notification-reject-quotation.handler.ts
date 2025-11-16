import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationRejectQuotationCommand } from '@Application/project/commands/impl/send-notification-reject-quotation.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationRejectQuotationCommand)
export class SendNotificationRejectQuotationHandler
  implements ICommandHandler<SendNotificationRejectQuotationCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationRejectQuotationCommand) {
    try {
      const { userId, projectId, projectName } =
        command.sendNotificationRejectQuotationCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Penawaran untuk proyek ${projectName} ditolak`;
      const title = 'Penawaran Proyek Ditolak';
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

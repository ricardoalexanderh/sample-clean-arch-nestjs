import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationAcceptQuotationCommand } from '@Application/project/commands/impl/send-notification-accept-quotation.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationAcceptQuotationCommand)
export class SendNotificationAcceptQuotationHandler
  implements ICommandHandler<SendNotificationAcceptQuotationCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationAcceptQuotationCommand) {
    try {
      const { userId, projectId, projectName, invoiceNumber } =
        command.sendNotificationAcceptQuotationCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Penawaran untuk proyek ${projectName} diterima. Menunggu pembayaran Invoice dengan no ${invoiceNumber}.`;
      const title = 'Penawaran Proyek Berhasil';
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

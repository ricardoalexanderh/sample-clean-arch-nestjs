import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationSendInvoiceCommand } from '../impl/send-notification-send-invoice.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationSendInvoiceCommand)
export class SendNotificationSendInvoiceHandler
  implements ICommandHandler<SendNotificationSendInvoiceCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationSendInvoiceCommand) {
    try {
      const { userId, projectId, projectName, termNumber } =
        command.sendNotificationSendInvoiceCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Berikut adalah invoice untuk termin ${termNumber} pada ${projectName}.`;
      const title = 'New Invoice';
      await this.pushNotificationService.sendNotification(
        userId,
        bodyMessage,
        title,
        {
          clickAction: ClickAction.INVOICE_LIST,
          projectId: projectId.toString(),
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

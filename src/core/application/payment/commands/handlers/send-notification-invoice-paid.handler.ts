import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationInvoicePaidCommand } from '../impl/send-notification-invoice-paid.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationInvoicePaidCommand)
export class SendNotificationInvoicePaidHandler
  implements ICommandHandler<SendNotificationInvoicePaidCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationInvoicePaidCommand) {
    try {
      const {
        proUserId,
        ownerUserId,
        invoiceId,
        invoiceNumber,
        paymentStageNumber,
        projectId,
        projectName,
      } = command.sendNotificationInvoicePaidCommandParameter;
      const invoiceEntity =
        await this.prismaRepository.invoiceEntity.findUniqueOrThrow({
          where: {
            id: invoiceId,
          },
          include: {
            paymentStage: {
              where: {
                isActive: true,
              },
            },
          },
        });
      if (invoiceEntity.paymentStage.length > 1) {
        //Split InvoicePaid
        //TODO: Use i18n
        let bodyMessage = `Pembayaran Anda berhasil untuk invoice ${invoiceNumber} tahap ${paymentStageNumber} proyek ${projectName}`;
        let title = 'Pembayaran Berhasil';
        await this.pushNotificationService.sendNotification(
          ownerUserId,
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
            forUserId: ownerUserId,
            projectId: projectId,
          },
        });

        bodyMessage = `Pembayaran bertahap sudah diterima untuk invoice ${invoiceNumber} tahap ${paymentStageNumber} pada proyek ${projectName}`;
        title = 'Pembayaran Diterima';
        await this.pushNotificationService.sendNotification(
          proUserId,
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
            forUserId: proUserId,
            projectId: projectId,
          },
        });
      } else {
        //Single
        //TODO: Use i18n
        let bodyMessage = `Pembayaran Anda berhasil untuk invoice ${invoiceNumber} proyek ${projectName}`;
        let title = 'Pembayaran Berhasil';
        await this.pushNotificationService.sendNotification(
          ownerUserId,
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
            forUserId: ownerUserId,
            projectId: projectId,
          },
        });

        bodyMessage = `Pembayaran sudah diterima untuk invoice ${invoiceNumber} pada proyek ${projectName}`;
        title = 'Pembayaran Diterima';
        await this.pushNotificationService.sendNotification(
          proUserId,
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
            forUserId: proUserId,
            projectId: projectId,
          },
        });
      }
    } catch (error) {
      Logger.log(error);
    }
  }
}

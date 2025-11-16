import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryInvoicePaidCommand } from '../impl/log-history-invoice-paid.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryInvoicePaidCommand)
export class LogHistoryInvoicePaidHandler
  implements ICommandHandler<LogHistoryInvoicePaidCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: LogHistoryInvoicePaidCommand) {
    try {
      const {
        invoiceId,
        invoiceNumber,
        paymentStageNumber,
        projectId,
        ownerUserId,
      } = command.logHistoryInvoicePaidCommandParameter;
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
      const userOwner = await this.prismaRepository.userEntity.findFirstOrThrow(
        {
          where: {
            id: ownerUserId,
            isActive: true,
          },
        },
      );
      if (invoiceEntity.paymentStage.length > 1) {
        //Split InvoicePaid
        //TODO: Use i18n
        const bodyMessage = `${userOwner.name} melakukan pembayaran tahap ke ${paymentStageNumber} untuk Invoice ${invoiceNumber}`;
        const title = 'Pembayaran Berhasil';
        await this.prismaRepository.projectHistoryEntity.create({
          data: {
            title,
            description: bodyMessage,
            projectId: projectId,
          },
        });
      } else {
        //Single
        //TODO: Use i18n
        const bodyMessage = `${userOwner.name} melakukan pembayaran untuk Invoice ${invoiceNumber}`;
        const title = 'Pembayaran Berhasil';
        await this.prismaRepository.projectHistoryEntity.create({
          data: {
            title,
            description: bodyMessage,
            projectId: projectId,
          },
        });
      }
    } catch (error) {
      Logger.log(error);
    }
  }
}

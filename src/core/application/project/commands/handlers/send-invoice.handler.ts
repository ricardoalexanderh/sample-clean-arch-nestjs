import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendInvoiceCommand } from '@Application/project/commands/impl/send-invoice.command';
import { InvoiceStatus } from '@Domain/common/enums/invoice-status.enum';
import { Invoice } from '@Domain/models/payment/invoice.model';

@CommandHandler(SendInvoiceCommand)
export class SendInvoiceHandler implements ICommandHandler<SendInvoiceCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: SendInvoiceCommand) {
    const { invoiceId } = command.sendInvoiceCommandParameter;
    const invoiceEntity = await this.prismaRepository.invoiceEntity.update({
      data: {
        invoiceDate: new Date(),
        invoiceStatusId: InvoiceStatus.MenungguPembayaran,
        updatedAt: new Date(),
        paymentStage: {
          updateMany: {
            data: {
              paymentStageStatusId: InvoiceStatus.MenungguPembayaran,
              updatedAt: new Date(),
            },
            where: {},
          },
        },
      },
      include: {
        paymentStage: {
          where: {
            isActive: true,
          },
        },
        project: true,
      },
      where: {
        id: invoiceId,
      },
    });

    const InvoiceModel = this.publisher.mergeClassContext(Invoice);
    const projectModel = new InvoiceModel(invoiceEntity);
    projectModel.onSentOrWaitingForPayment();
    projectModel.commit();
  }
}

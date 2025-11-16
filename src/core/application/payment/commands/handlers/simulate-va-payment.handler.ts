import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SimulateVAPaymentCommand } from '@Application/payment/commands/impl/simulate-va-payment.command';
import { InvoiceStatus } from '@Domain/common/enums/invoice-status.enum';
import { PaymentMethod } from '@Domain/common/enums/payment-method.enum';

@CommandHandler(SimulateVAPaymentCommand)
export class SimulateVAPaymentHandler
  implements ICommandHandler<SimulateVAPaymentCommand> {
  constructor(private readonly prismaRepository: PrismaRepository) { }

  /*
  invoice
  Rules: Jika semua payment_stage sudah terbayar maka
  - final_payment_date = now
  - invoice_status_id = 3
  - updated_at = now
  */

  async execute(command: SimulateVAPaymentCommand) {
    const { invoiceNumber, vaNumber, paymentAmount } =
      command.simulateVAPaymentCommandParameter;
    const numericPaymentAmount = +paymentAmount;
    const invoice = await this.prismaRepository.invoiceEntity.findFirstOrThrow({
      where: {
        invoiceNumber,
      },
    });
    const paymentStage =
      await this.prismaRepository.paymentStageEntity.findFirstOrThrow({
        where: {
          invoiceId: invoice.id,
          paymentStageVa: { some: { vaNumber } },
          amountAfterTax: paymentAmount,
          isActive: true,
        },
      });
    /*await this.prismaRepository.paymentStageVaEntity.findFirstOrThrow({
      where: {
        vaNumber,
        paymentStageId: paymentStage.id,
      },
    });*/

    const project = await this.prismaRepository.projectEntity.findFirstOrThrow({
      where: {
        id: invoice.projectId,
      },
    });
    const depositAmount = +paymentStage.amount;

    await this.prismaRepository.projectEntity.update({
      data: {
        proDepositAmount: project.proDepositAmount.toNumber() + depositAmount,
        updatedAt: new Date(),
      },
      where: {
        id: project.id,
      },
    });

    await this.prismaRepository.paymentStageEntity.update({
      data: {
        paymentAmount: numericPaymentAmount,
        paymentDate: new Date(),
        paymentStageStatusId: InvoiceStatus.Terbayar,
        paymentMethodId: PaymentMethod.VirtualAccount,
        paymentReferenceNumber: Math.random().toString(),
        paymentFromBankName: 'BCA',
        updatedAt: new Date(),
      },
      where: {
        id: paymentStage.id,
      },
    });

    const unpaidCount = await this.prismaRepository.paymentStageEntity.count({
      where: {
        invoiceId: invoice.id,
        paymentStageStatusId: { not: InvoiceStatus.Terbayar },
      },
    });

    if (unpaidCount === 0) {
      await this.prismaRepository.invoiceEntity.update({
        data: {
          finalPaymentDate: new Date(),
          invoiceStatusId: InvoiceStatus.Terbayar,
          updatedAt: new Date(),
        },
        where: {
          id: invoice.id,
        },
      });
    }

    return;
  }
}

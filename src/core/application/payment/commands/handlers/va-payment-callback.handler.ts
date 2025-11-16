import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { VAPaymentCallbackCommand } from '@Application/payment/commands/impl/va-payment-callback.command';
import { InvoiceStatus } from '@Domain/common/enums/invoice-status.enum';
import { PaymentMethod } from '@Domain/common/enums/payment-method.enum';
import { AlreadyExistsException } from '@Application/common/exceptions/already-exists.exception';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@Application/common/exceptions/unauthorized.exception';
import { Invoice } from '@Domain/models/payment/invoice.model';

@CommandHandler(VAPaymentCallbackCommand)
export class VAPaymentCallbackHandler
  implements ICommandHandler<VAPaymentCallbackCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly configService: ConfigService,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: VAPaymentCallbackCommand) {
    await this.prismaRepository.$transaction(
      async (tx) => {
        const {
          callback_token,
          webhook_id,
          bank_code,
          payment_id,
          transaction_timestamp,
          account_number,
          amount,
          merchant_code,
        } = command.vaPaymentCallbackCommandParameter;

        if (
          callback_token !==
          this.configService.get<string>('xenditApi.callbackVerificationToken')
        ) {
          throw new UnauthorizedException({});
        }

        const duplicatePayment = await tx.paymentStageEntity.findFirst({
          where: { callbackWebhookId: webhook_id },
        });
        if (duplicatePayment) {
          throw new AlreadyExistsException({});
        }

        const paymentStage = await tx.paymentStageEntity.findFirstOrThrow({
          where: {
            paymentStageVa: { some: { vaNumber: merchant_code + account_number } },
            amountAfterTax: amount,
            isActive: true,
            invoiceStatus: { id: {not: InvoiceStatus.Terbayar} },
          },
          include: {
            invoice: true,
          },
        });

        const project = await tx.projectEntity.findFirstOrThrow({
          where: {
            id: paymentStage.invoice.projectId,
          },
        });
        const depositAmount = +paymentStage.amount.add(paymentStage.ppnAmount);

        await tx.projectEntity.update({
          data: {
            proDepositAmount:
              project.proDepositAmount.toNumber() + depositAmount,
            updatedAt: new Date(),
          },
          where: {
            id: project.id,
          },
        });

        const paymentStageEntity = await tx.paymentStageEntity.update({
          data: {
            paymentAmount: amount,
            paymentDate: transaction_timestamp,
            paymentStageStatusId: InvoiceStatus.Terbayar,
            paymentMethodId: PaymentMethod.VirtualAccount,
            paymentReferenceNumber: payment_id,
            paymentFromBankName: bank_code,
            callbackWebhookId: webhook_id,
            updatedAt: new Date(),
          },
          where: {
            id: paymentStage.id,
          },
          include: {
            invoice: {
              include: {
                project: true,
              },
            },
          },
        });

        const unpaidCount = await tx.paymentStageEntity.count({
          where: {
            invoiceId: paymentStageEntity.invoice.id,
            isActive: true,            
            paymentStageStatusId: { not: InvoiceStatus.Terbayar },            
          },
        });

        const invoiceEntity = await tx.invoiceEntity.findUniqueOrThrow({
          where: {
            id: paymentStageEntity.invoice.id,
          },
          include: {
            project: true,
          },
        });

        const InvoiceModel = this.publisher.mergeClassContext(Invoice);
        const invoiceModel = new InvoiceModel(invoiceEntity);

        if (unpaidCount === 0) {
          await tx.invoiceEntity.update({
            data: {
              finalPaymentDate: transaction_timestamp,
              invoiceStatusId: InvoiceStatus.Terbayar,
              updatedAt: new Date(),
            },
            where: {
              id: paymentStage.invoice.id,
            },
          });

          invoiceModel.onFullyPaid();
          invoiceModel.commit();
        }

        invoiceModel.onPaid(paymentStageEntity);
        invoiceModel.commit();

        return;
      },
      {
        maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
        timeout: this.configService.get<number>('app.dbTimeout'),
      },
    );
  }
}

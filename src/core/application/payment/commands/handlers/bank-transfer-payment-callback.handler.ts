import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { BankTransferPaymentCallbackCommand } from '@Application/payment/commands/impl/bank-transfer-payment-callback.command';
import { InvoiceStatus } from '@Domain/common/enums/invoice-status.enum';
import { PaymentMethod } from '@Domain/common/enums/payment-method.enum';
import { AlreadyExistsException } from '@Application/common/exceptions/already-exists.exception';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@Application/common/exceptions/unauthorized.exception';
import { Invoice } from '@Domain/models/payment/invoice.model';

@CommandHandler(BankTransferPaymentCallbackCommand)
export class BankTransferPaymentCallbackHandler
  implements ICommandHandler<BankTransferPaymentCallbackCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly configService: ConfigService,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: BankTransferPaymentCallbackCommand) {
    await this.prismaRepository.$transaction(
      async (tx) => {
        const {
          callback_token,
          webhook_id,
          invoiceNumber,
          bankCode,
          paymentId,
          transactionTimestamp,
          amount,
        } = command.bankTransferPaymentCallbackCommandParameter;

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

        const paymentStage = await tx.paymentStageEntity.findFirst({
          where: {
            invoice: {
              invoiceNumber: invoiceNumber,
            },
            OR: [
              {
                uniqueAmount: amount,
              },
              {
                amountAfterTax: amount,
              }
            ],
            isActive: true,
            invoiceStatus: { id: {not: InvoiceStatus.Terbayar} },
          },
          orderBy: {
            stageNumber: 'asc',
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
            paymentDate: transactionTimestamp,
            paymentStageStatusId: InvoiceStatus.Terbayar,
            paymentMethodId: PaymentMethod.Transfer,
            paymentReferenceNumber: paymentId,
            paymentFromBankName: bankCode,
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
              finalPaymentDate: transactionTimestamp,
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
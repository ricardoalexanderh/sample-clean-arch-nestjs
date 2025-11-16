import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { Prisma } from '@prisma/client';
import { InvoiceStatus } from '@Domain/common/enums/invoice-status.enum';
import { ConfigService } from '@nestjs/config';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { PaymentGatewayService } from '@Application/common/interfaces/payment-gateway.service';
import { DeletePaymentStageCommand } from '../impl/delete-payment-stage.command';
import { PaidInvoiceException } from '@Application/common/exceptions/paid-invoice.exception';

@CommandHandler(DeletePaymentStageCommand)
export class DeletePaymentStageHandler
  implements ICommandHandler<DeletePaymentStageCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly configService: ConfigService,
    private readonly mapperService: MapperService,
    private readonly paymentGatewayService: PaymentGatewayService,
  ) { }

  async execute(command: DeletePaymentStageCommand) {
    const { invoiceId, stageId } = command.deletePaymentStageCommandParameter;

    await this.prismaRepository.$transaction(
      async (tx) => {
        const activePaymentStages = await tx.paymentStageEntity.findMany({
          where: {
            invoiceId,
            isActive: true,
          },
        });
        /*if (activePaymentStages.length == 2 && activePaymentStages.findIndex(data => data.paymentStageStatusId === InvoiceStatus.Terbayar) >= 0) {
          throw new PaidInvoiceException();
        }*/
        /*const paymentStage = await tx.paymentStageEntity.findUnique({
          where: {
            id: stageId,
            isActive: true,
          },
        });*/
        /*if (activePaymentStages.findIndex(data => data.id === stageId && data.paymentStageStatusId === InvoiceStatus.Terbayar) >= 0) {//paymentStage.paymentStageStatusId === InvoiceStatus.Terbayar) {
          throw new PaidInvoiceException();
        }*/
        if (activePaymentStages.findIndex(data => data.paymentStageStatusId === InvoiceStatus.Terbayar) >= 0) {
          throw new PaidInvoiceException();
        }

        const deletedAmount = await tx.paymentStageEntity.update({
          where: {
            id: stageId,
          },
          data: {
            isActive: false,
            updatedAt: new Date(),
          },
          select: {
            amount: true,
            amountAfterTax: true,
            ppnAmount: true,
            pphAmount: true,
          },
        });
        const paymentStages = await tx.paymentStageEntity.findMany({
          where: {
            invoiceId: invoiceId,
            isActive: true,
          },
          orderBy: {
            stageNumber: Prisma.SortOrder.asc,
          },
        });

        paymentStages[paymentStages.length - 1].amount = paymentStages[
          paymentStages.length - 1
        ].amount.add(deletedAmount.amount);
        paymentStages[paymentStages.length - 1].ppnAmount = paymentStages[
          paymentStages.length - 1
        ].ppnAmount.add(deletedAmount.ppnAmount);
        paymentStages[paymentStages.length - 1].pphAmount = paymentStages[
          paymentStages.length - 1
        ].pphAmount.add(deletedAmount.pphAmount);
        paymentStages[paymentStages.length - 1].amountAfterTax = paymentStages[
          paymentStages.length - 1
        ].amountAfterTax.add(deletedAmount.amountAfterTax);
        paymentStages[paymentStages.length - 1].uniqueAmount = paymentStages[
          paymentStages.length - 1
        ].uniqueAmount.add(deletedAmount.amountAfterTax);

        await tx.paymentStageEntity.update({
          data: paymentStages[paymentStages.length - 1],
          where: {
            id: paymentStages[paymentStages.length - 1].id,
          },
        });

        const paymentStageVas = await tx.paymentStageVaEntity.findMany({
          where: {
            paymentStageId: paymentStages[paymentStages.length - 1].id,
          },
          include: {
            vaBank: true,
            paymentStage: {
              include: {
                invoice: {
                  include: {
                    project: {
                      include: {
                        userPro: true,
                      },
                    },
                  },
                },
              },
            },
          },
        });
        for (const currentVa of paymentStageVas) {
          const vaNumber = await this.paymentGatewayService.generateVA(
            currentVa.paymentStage.invoice.project.userPro.name,
            currentVa.vaBank.xenditBankCode,
            paymentStages[paymentStages.length - 1].amountAfterTax.toNumber(),
          );
          await tx.paymentStageVaEntity.update({
            where: {
              id: currentVa.id,
            },
            data: {
              vaNumber: vaNumber,
            },
          });
        }

        let counter = 1;
        for (const ps of paymentStages) {
          await tx.paymentStageEntity.update({
            where: {
              id: ps.id,
            },
            data: {
              stageNumber: counter,
            },
          });

          counter++;
        }
      },
      {
        maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
        timeout: this.configService.get<number>('app.dbTimeout'),
      },
    );

    /*return this.mapperService.map<InvoiceDto, any>(
      InvoiceDto,
      await this.prismaRepository.invoiceEntity.findUnique({
        where: {
          id: invoiceId,
        },
        include: {
          paymentStage: {
            include: {
              invoiceStatus: true,
            },
          },
          invoiceStatus: true,
        },
      }),
    );*/
  }
}

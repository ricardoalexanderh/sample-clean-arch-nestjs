import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SplitPaymentCommand } from '@Application/project/commands/impl/split-payment.command';
import { Prisma } from '@prisma/client';
import { InvoiceStatus } from '@Domain/common/enums/invoice-status.enum';
import { SplitPaymentDto } from '@Application/project/dtos/outputs/split-payment.dto';
import { ConfigService } from '@nestjs/config';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { PaymentGatewayService } from '@Application/common/interfaces/payment-gateway.service';

@CommandHandler(SplitPaymentCommand)
export class SplitPaymentHandler
  implements ICommandHandler<SplitPaymentCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly configService: ConfigService,
    private readonly mapperService: MapperService,
    private readonly paymentGatewayService: PaymentGatewayService,
  ) { }

  async execute(command: SplitPaymentCommand) {
    const { projectId, invoiceId, paymentStageCount, paymentStages } =
      command.splitPaymentCommandParameter;

    await this.prismaRepository.$transaction(
      async (tx) => {
        const projectEntity = await tx.projectEntity.findUnique({
          where: {
            id: projectId,
          },
        });

        const currentPaymentStageEntity =
          await tx.paymentStageEntity.findFirstOrThrow({
            where: {
              invoiceId: invoiceId,
              isActive: true,
            },
            include: {
              paymentStageVa: {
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
              },
            },
          });

        await tx.paymentStageEntity.updateMany({
          data: {
            isActive: false,
            updatedAt: new Date(),
          },
          where: {
            invoiceId: invoiceId,
            isActive: true,
          },
        });

        for (let index = 0; index < paymentStageCount; index++) {
          const ppnAmount = +(
            (projectEntity.ppnPercentage.toNumber() *
              paymentStages[index].amount) /
            100
          ).toFixed(2);
          const pphAmount = +(
            (projectEntity.pphPercentage.toNumber() *
              paymentStages[index].amount) /
            100
          ).toFixed(2);
          const amountAfterTax =
            paymentStages[index].amount + ppnAmount - pphAmount;

          const paymentStageEntity: Prisma.PaymentStageEntityCreateInput = {
            stageNumber: index + 1,
            invoice: {
              connect: {
                id: invoiceId,
              },
            },
            invoiceStatus: {
              connect: {
                id: InvoiceStatus.MenungguPembayaran,
              },
            },
            amount: paymentStages[index].amount,
            ppnAmount,
            pphAmount,
            amountAfterTax,
            uniqueAmount:
              amountAfterTax + Math.floor(100 + Math.random() * 900),
          };

          const newPaymentStageEntity = await tx.paymentStageEntity.create({
            data: paymentStageEntity,
          });

          for (const currentVa of currentPaymentStageEntity.paymentStageVa) {
            const vaNumber = await this.paymentGatewayService.generateVA(
              currentVa.paymentStage.invoice.project.userPro.name,
              currentVa.vaBank.xenditBankCode,
              newPaymentStageEntity.amountAfterTax.toNumber(),
            );
            await tx.paymentStageVaEntity.create({
              data: {
                vaNumber: vaNumber,
                paymentStage: {
                  connect: {
                    id: newPaymentStageEntity.id,
                  },
                },
                vaBank: {
                  connect: {
                    id: currentVa.vaBankId,
                  },
                },
              },
            });
          }
        }
      },
      {
        maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
        timeout: this.configService.get<number>('app.dbTimeout'),
      },
    );

    const invoiceCount = await this.prismaRepository.invoiceEntity.count({
      where: {
        projectId,
      },
    });

    const data = this.mapperService.map<SplitPaymentDto, any>(
      SplitPaymentDto,
      await this.prismaRepository.projectEntity.findUnique({
        where: {
          id: projectId,
        },
        include: {
          invoice: {
            include: {
              invoiceStatus: true,
              paymentStage: {
                include: {
                  invoiceStatus: true,
                },
                where: {
                  isActive: true,
                },
              },
            },
          },
        },
      }),
    );

    for (const invoice of data.invoices) {
      if (invoice.termNumber === invoiceCount) {
        invoice.isNeedRating = false;
      }
    }

    return data;
  }
}

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetVaHowToPayQuery } from '@Application/project/queries/impl/get-va-how-to-pay.query';
import { VaHowToPayDto } from '@Application/project/dtos/outputs/va-how-to-pay.dto';
import { HowToPay } from '@Application/common/dtos/how-to-pay.dto';
import { Prisma } from '@prisma/client';
import { PaymentGatewayService } from '@Application/common/interfaces/payment-gateway.service';

@QueryHandler(GetVaHowToPayQuery)
export class GetVaHowToPayHandler implements IQueryHandler<GetVaHowToPayQuery> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
    private readonly paymentGatewayService: PaymentGatewayService,
  ) {}

  async execute(query: GetVaHowToPayQuery) {
    const { stageId, bankId } = query.getVaHowToPayQueryParameter;

    let paymentStageVaEntity =
      await this.prismaRepository.paymentStageVaEntity.findFirst({
        where: {
          paymentStageId: stageId,
          vaBankId: bankId,
        },
      });

    if (!paymentStageVaEntity) {
      const vaBank = await this.prismaRepository.vaBankEntity.findUnique({
        where: {
          id: bankId,
        },
      });
      const paymentStageEntity =
        await this.prismaRepository.paymentStageEntity.findUnique({
          where: {
            id: stageId,
          },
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
        });      
      const vaNumber = await this.paymentGatewayService.generateVA(
        paymentStageEntity.invoice.project.userPro.name,
        vaBank.xenditBankCode,
        paymentStageEntity.amountAfterTax.toNumber(),
      );

      const paymentStageVaEntityCreate: Prisma.PaymentStageVaEntityCreateInput =
        {
          vaNumber: vaNumber,
          paymentStage: {
            connect: {
              id: stageId,
            },
          },
          vaBank: {
            connect: {
              id: bankId,
            },
          },
        };

      await this.prismaRepository.paymentStageVaEntity.create({
        data: paymentStageVaEntityCreate,
      });

      paymentStageVaEntity =
        await this.prismaRepository.paymentStageVaEntity.findFirstOrThrow({
          where: {
            paymentStageId: stageId,
            vaBankId: bankId,
          },
        });
    }

    const howToPay = this.mapperService.mapArray<HowToPay, any>(
      HowToPay,
      await this.prismaRepository.vaPaymentChannelEntity.findMany({
        where: {
          vaBankId: bankId,
          isActive: true,
        },
        include: {
          vaPaymentSteps: {
            where: {
              isActive: true,
            },
            orderBy: {
              stepNumber: Prisma.SortOrder.asc,
            },
          },
        },
      }),
    );

    const results = new VaHowToPayDto();
    results.vaNumber = paymentStageVaEntity.vaNumber;
    results.howToPay = howToPay;

    return results;
  }
}

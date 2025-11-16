import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetTransferHowToPayQuery } from '@Application/project/queries/impl/get-transfer-how-to-pay.query';
import { HowToPay } from '@Application/common/dtos/how-to-pay.dto';
import { Prisma } from '@prisma/client';
import { TransferHowToPayDto } from '@Application/project/dtos/outputs/transfer-how-to-pay.dto';

@QueryHandler(GetTransferHowToPayQuery)
export class GetTransferHowToPayHandler
  implements IQueryHandler<GetTransferHowToPayQuery>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetTransferHowToPayQuery) {
    const { stageId, bankId } = query.getTransferHowToPayQueryParameter;

    const paymentStageEntity =
      await this.prismaRepository.paymentStageEntity.findUniqueOrThrow({
        where: {
          id: stageId,
        },
      });

    const transferAccountEntity =
      await this.prismaRepository.transferAccountEntity.findFirstOrThrow({
        where: {
          bankId: bankId,
        },
      });

    const howToPay = this.mapperService.mapArray<HowToPay, any>(
      HowToPay,
      await this.prismaRepository.transferPaymentChannelEntity.findMany({
        where: {
          bankId: bankId,
          isActive: true,
        },
        include: {
          transferPaymentSteps: {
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

    const results = new TransferHowToPayDto();
    results.branch = transferAccountEntity.branchCity;
    results.accountName = transferAccountEntity.accountName;
    results.accountNumber = transferAccountEntity.accountNumber;
    results.amount = paymentStageEntity.uniqueAmount.toNumber();
    results.howToPay = howToPay;

    return results;
  }
}

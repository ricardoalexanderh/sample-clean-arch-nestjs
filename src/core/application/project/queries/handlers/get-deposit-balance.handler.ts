import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetDepositBalanceQuery } from '../impl/get-deposit-balance.query';
import { DepositBalanceDto } from '@Application/project/dtos/outputs/deposit-balance.dto';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';

@QueryHandler(GetDepositBalanceQuery)
export class GetDepositBalanceHandler
  implements IQueryHandler<GetDepositBalanceQuery>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetDepositBalanceQuery) {
    const { projectId } = query.getDepositBalanceQueryParameter;

    const projectEntity = await this.prismaRepository.projectEntity.findUnique({
      where: {
        id: projectId,
      },
    });

    const paymentRequestAggregate =
      await this.prismaRepository.paymentRequestEntity.aggregate({
        where: {
          projectId,
        },
        _sum: {
          requestAmount: true,
          retentionAmount: true,
        },
      });

    let depositBalanceAfterPPN = projectEntity.proDepositAmount.toNumber();
    /*.add(
      +projectEntity.ppnPercentage
        .mul(projectEntity.proDepositAmount)
        .div(100)
        .toFixed(2),
    )
    .toNumber();*/
    const totalRequestAmount = paymentRequestAggregate._sum.requestAmount
      ? paymentRequestAggregate._sum.requestAmount.toNumber()
      : 0;
    const totalProgressAmount = projectEntity.progressAmount
      ? projectEntity.progressAmount.toNumber()
      : 0;
    let completedAmountAfterPPN =
      totalProgressAmount - totalRequestAmount; /*+projectEntity.progress
      .mul(projectEntity.totalAmount.add(projectEntity.ppnAmount))
      .div(100)
      .toFixed();*/

    let retentionPercentage = projectEntity.retentionPercentage
      ? projectEntity.retentionPercentage.toNumber()
      : 0;
    if (
      +projectEntity.retentionPercentage > 0 &&
      projectEntity.projectStatusId == ProjectStatus.ProyekSelesai
    ) {
      retentionPercentage = 0;
      const totalRetentionAmount = paymentRequestAggregate._sum.retentionAmount
        ? paymentRequestAggregate._sum.retentionAmount.toNumber()
        : 0;
      completedAmountAfterPPN += totalRetentionAmount;
      depositBalanceAfterPPN += totalRetentionAmount;
    }

    const depositBalanceDto: DepositBalanceDto = {
      feePercentage: projectEntity.feePercentage.toNumber(),
      retentionPercentage: retentionPercentage,
      ppnPercentage: projectEntity.ppnPercentage.toNumber(),
      pphPercentage: projectEntity.pphPercentage.toNumber(),
      depositBalanceAfterPPN,
      completedAmountAfterPPN,
      maxAmountAfterPPN:
        completedAmountAfterPPN > depositBalanceAfterPPN
          ? depositBalanceAfterPPN
          : completedAmountAfterPPN,
    };

    return this.mapperService.map<DepositBalanceDto, any>(
      DepositBalanceDto,
      depositBalanceDto,
    );
  }
}

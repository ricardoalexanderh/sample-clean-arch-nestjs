import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetProjectDetailQuery } from '@Application/project/queries/impl/get-project-detail.query';
import { ProjectDetailDto } from '@Application/project/dtos/outputs/project-detail.dto';
import { JobCompletionStatus } from '@Domain/common/enums/job-completion-status.enum';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';

@QueryHandler(GetProjectDetailQuery)
export class GetProjectDetailHandler
  implements IQueryHandler<GetProjectDetailQuery>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetProjectDetailQuery) {
    const { projectId, userId } = query.getProjectDetailQueryParameter;

    const invoiceCount = await this.prismaRepository.invoiceEntity.count({
      where: {
        projectId,
      },
    });

    const projectEntity = await this.prismaRepository.projectEntity.findUnique({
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
              orderBy: {
                stageNumber: 'asc',
              },
            },
          },
          orderBy: {
            termNumber: 'asc',
          },
        },
        job: {
          //TODO: Temporarily disabled
          /*where: {
            isActive: true,
          },*/
          include: {
            jobStatus: true,
            jobCompletion: {
              where: {
                isActive: true,
                jobCompletionStatusId: JobCompletionStatus.MenungguReview,
              },
              include: {
                jobCompletionStatus: true,
              },
            },
          },
        },
        userOwner: true,
        projectFile: true,
        projectPurpose: true,
        projectType: true,
        projectStatus: true,
        userPro: true,
        member: {
          where: {
            userId,
            isActive: true,
          },
        },
      },
    });
    let depositBalanceAfterPPN = projectEntity.proDepositAmount.toNumber();
    let retentionPercentage = projectEntity.retentionPercentage
      ? projectEntity.retentionPercentage.toNumber()
      : 0;
    if (
      +projectEntity.retentionPercentage > 0 &&
      projectEntity.projectStatusId == ProjectStatus.ProyekSelesai
    ) {
      retentionPercentage = 0;
      const paymentRequestAggregate =
        await this.prismaRepository.paymentRequestEntity.aggregate({
          where: {
            projectId,
          },
          _sum: {
            retentionAmount: true,
          },
        });
      const totalRetentionAmount = paymentRequestAggregate._sum.retentionAmount
        ? paymentRequestAggregate._sum.retentionAmount.toNumber()
        : 0;
      depositBalanceAfterPPN += totalRetentionAmount;
    }

    const data = this.mapperService.map<ProjectDetailDto, any>(
      ProjectDetailDto,
      {
        ...projectEntity,
        proDepositAmount: depositBalanceAfterPPN,
        retentionPercentage: retentionPercentage,
      },
    );

    if (data.ownerUserId === userId || data.proUserId === userId) {
      data.approvalAccess = true;
    }

    for (const invoice of data.invoices) {
      if (invoice.termNumber === invoiceCount) {
        invoice.isNeedRating = false;
      }
    }

    return data;
  }
}

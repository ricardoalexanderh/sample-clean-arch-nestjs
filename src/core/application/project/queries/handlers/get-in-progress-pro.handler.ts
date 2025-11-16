import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetInProgressProQuery } from '@Application/project/queries/impl/get-in-progress-pro.query';
import { ProOverviewDto } from '@Application/project/dtos/outputs/pro-overview.dto';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { ProjectRevisionStatus } from '@Domain/common/enums/project-revision-status.enum';

@QueryHandler(GetInProgressProQuery)
export class GetInProgressProHandler
  implements IQueryHandler<GetInProgressProQuery> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) { }

  async execute(query: GetInProgressProQuery) {
    const { userId } = query.getInProgressProQueryParameter;
    const data: any = await this.prismaRepository.projectEntity.findMany({
      where: {
        OR: [
          { proId: userId },
          {
            member: {
              some: { userId: userId, isActive: true, isApprove: true },
            },
          },
        ],
        isActive: true,
        AND: [
          {
            OR: [
              { projectStatusId: { not: ProjectStatus.ProyekSelesai } },
              {
                projectAddRevisionStatusId:
                  ProjectRevisionStatus.MenungguReview,
              },
              {
                projectAddRevisionStatusId: ProjectRevisionStatus.Revisi,
              },
            ],
          },
        ],
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        job: true,
        projectStatus: true,
        userOwner: true,
        projectAddRevisionStatus: true,
        additionalJob: true,
        additionalInvoice: {
          include: {
            additionalPaymentStage: {
              include: {
                additionalPaymentStageVa: true,
              },
            },
          },
        },
        additionalProjectFile: true,
        member: {
          where: {
            userId,
            isActive: true,
          },
        },
      },
    });
    //Assign additionalRevision to root data so it enables data mapping
    data.forEach((row) =>
      row.projectAddRevisionStatusId === ProjectRevisionStatus.MenungguReview ||
        row.projectAddRevisionStatusId === ProjectRevisionStatus.Revisi
        ? (row.additionalRevision = row)
        : null,
    );
    const results = this.mapperService.mapArray<ProOverviewDto, any>(
      ProOverviewDto,
      data,
    );

    for (const data of results) {
      if (data.proUserId === userId) {
        data.approvalAccess = true;
      }
    }

    return results;
  }
}

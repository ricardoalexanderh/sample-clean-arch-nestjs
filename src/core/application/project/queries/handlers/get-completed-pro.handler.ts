import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetCompletedProQuery } from '@Application/project/queries/impl/get-completed-pro.query';
import { ProOverviewDto } from '@Application/project/dtos/outputs/pro-overview.dto';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { ProjectRevisionStatus } from '@Domain/common/enums/project-revision-status.enum';

@QueryHandler(GetCompletedProQuery)
export class GetCompletedProHandler
  implements IQueryHandler<GetCompletedProQuery> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) { }

  async execute(query: GetCompletedProQuery) {
    const { userId } = query.getCompletedProQueryParameter;
    const results = this.mapperService.mapArray<ProOverviewDto, any>(
      ProOverviewDto,
      await this.prismaRepository.projectEntity.findMany({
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
          projectStatusId: ProjectStatus.ProyekSelesai,
          AND: [
            {
              OR: [
                { projectAddRevisionStatusId: null },
                {
                  AND: [
                    {
                      projectAddRevisionStatusId: { not: null },
                    },
                    {
                      projectAddRevisionStatusId: {
                        not:
                          ProjectRevisionStatus.MenungguReview,
                      },
                    },
                    {
                      projectAddRevisionStatusId: {
                        not:
                          ProjectRevisionStatus.Revisi,
                      },
                    },
                  ],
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
          member: {
            where: {
              userId,
              isActive: true,
            },
          },
        },
      }),
    );

    for (const data of results) {
      if (data.proUserId === userId) {
        data.approvalAccess = true;
      }
    }

    return results;
  }
}

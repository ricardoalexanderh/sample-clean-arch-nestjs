import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetProjectListQuery } from '@Application/project/queries/impl/get-project-list.query';
import { ProjectListDto } from '@Application/project/dtos/outputs/project-list.dto';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { JobCompletionStatus } from '@Domain/common/enums/job-completion-status.enum';

@QueryHandler(GetProjectListQuery)
export class GetProjectListHandler
  implements IQueryHandler<GetProjectListQuery>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetProjectListQuery) {
    const { userId } = query.getProjectListQueryParameter;
    const results = this.mapperService.mapArray<ProjectListDto, any>(
      ProjectListDto,
      await this.prismaRepository.projectEntity.findMany({
        where: {
          AND: [
            {
              OR: [
                {
                  ownerId: userId,
                },
                {
                  proId: userId,
                },
                {
                  member: {
                    some: { userId: userId, isActive: true, isApprove: true },
                  },
                },
              ],
            },
            {
              projectStatusId: ProjectStatus.ProyekBerjalan,
            },
            {
              isActive: true,
            },
          ],
        },
        include: {
          userOwner: true,
          userPro: true,
          member: {
            where: {
              userId,
              isActive: true,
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
        },
      }),
    );

    for (const data of results) {
      if (data.ownerUserId === userId || data.proUserId === userId) {
        data.approvalAccess = true;
      }
    }

    return results;
  }
}

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetJobListQuery } from '@Application/project/queries/impl/get-job-list.query';
import { JobListDto } from '@Application/project/dtos/outputs/job-list.dto';
import { JobCompletionStatus } from '@Domain/common/enums/job-completion-status.enum';

@QueryHandler(GetJobListQuery)
export class GetJobListHandler implements IQueryHandler<GetJobListQuery> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetJobListQuery) {
    const { projectId } = query.getJobListQueryParameter;
    const results = this.mapperService.mapArray<JobListDto, any>(
      JobListDto,
      await this.prismaRepository.jobEntity.findMany({
        where: {
          projectId,
          //TODO: Temporarily disabled
          //isActive: true,
        },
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
      }),
    );

    return results;
  }
}

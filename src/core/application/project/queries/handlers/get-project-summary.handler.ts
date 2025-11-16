import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetProjectSummaryQuery } from '@Application/project/queries/impl/get-project-summary.query';
import { ProjectSummaryDto } from '@Application/project/dtos/outputs/project-summary.dto';

@QueryHandler(GetProjectSummaryQuery)
export class GetProjectSummaryHandler
  implements IQueryHandler<GetProjectSummaryQuery> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) { }

  async execute(query: GetProjectSummaryQuery) {
    const { projectId } = query.getProjectSummaryQueryParameter;
    return this.mapperService.map<ProjectSummaryDto, any>(
      ProjectSummaryDto,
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
                  paymentStageVa: {
                    include: {
                      vaBank: true,
                    },
                  },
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
          //TODO: Temporarily disabled
          job: true, //{ where: { isActive: true } },
          userOwner: true,
          projectFile: true,
          projectPurpose: true,
          projectType: true,
          projectStatus: true,
          userPro: true,
        },
      }),
    );
  }
}

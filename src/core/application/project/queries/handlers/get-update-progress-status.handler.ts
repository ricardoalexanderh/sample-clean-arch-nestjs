import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetUpdateProgressStatusQuery } from '@Application/project/queries/impl/get-update-progress-status.query';
import { UpdateProgressStatusDto } from '@Application/project/dtos/outputs/update-progress-status.dto';

@QueryHandler(GetUpdateProgressStatusQuery)
export class GetUpdateProgressStatusHandler
  implements IQueryHandler<GetUpdateProgressStatusQuery>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetUpdateProgressStatusQuery) {
    const { jobId, messageId } = query.getUpdateProgressStatusQueryParameter;

    return this.mapperService.map<UpdateProgressStatusDto, any>(
      UpdateProgressStatusDto,
      await this.prismaRepository.jobCompletionEntity.findFirst({
        where: {
          jobId,
          messageId,
        },
      }),
    );
  }
}

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetHistoryQuery } from '@Application/project/queries/impl/get-history.query';
import { HistoryDto } from '@Application/project/dtos/outputs/history.dto';
import { Audience } from '@Domain/common/enums/audience.enum';

@QueryHandler(GetHistoryQuery)
export class GetHistoryHandler implements IQueryHandler<GetHistoryQuery> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetHistoryQuery) {
    const { projectId, userId } = query.getHistoryQueryParameter;
    const userEntity = await this.prismaRepository.userEntity.findFirstOrThrow({
      where: {
        id: userId,
        isActive: true,
      },
    });
    const results = this.mapperService.mapArray<HistoryDto, any>(
      HistoryDto,
      await this.prismaRepository.projectHistoryEntity.findMany({
        where: {
          projectId,
          OR: [
            { audience: Audience.All },
            { audience: userEntity.profileType },
          ],
        },
      }),
    );

    return results;
  }
}

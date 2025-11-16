import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetAllProjectPurposesQuery } from '@Application/master/queries/impl/get-all-project-purposes.query';
import { ProjectPurposeDto } from '@Application/master/dtos/outputs/project-purpose.dto';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { ProjectPurposeEntity } from '@prisma/client';

@QueryHandler(GetAllProjectPurposesQuery)
export class GetAllProjectPurposesHandler
  implements IQueryHandler<GetAllProjectPurposesQuery>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetAllProjectPurposesQuery) {
    const { skip, take } = query.getAllProjectPurposesQueryParameter;
    return this.mapperService.mapArray<ProjectPurposeDto, ProjectPurposeEntity>(
      ProjectPurposeDto,
      await this.prismaRepository.projectPurposeEntity.findMany({
        skip: skip,
        take: take,
        where: {
          isActive: true,
        },
      }),
    );
  }
}

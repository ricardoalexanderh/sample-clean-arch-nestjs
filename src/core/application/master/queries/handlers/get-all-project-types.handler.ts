import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetAllProjectTypesQuery } from '@Application/master/queries/impl/get-all-project-types.query';
import { ProjectTypeDto } from '@Application/master/dtos/outputs/project-type.dto';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { ProjectTypeEntity } from '@prisma/client';

@QueryHandler(GetAllProjectTypesQuery)
export class GetAllProjectTypesHandler
  implements IQueryHandler<GetAllProjectTypesQuery>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetAllProjectTypesQuery) {
    const { skip, take } = query.getAllProjectTypesQueryParameter;
    return this.mapperService.mapArray<ProjectTypeDto, ProjectTypeEntity>(
      ProjectTypeDto,
      await this.prismaRepository.projectTypeEntity.findMany({
        skip: skip,
        take: take,
        where: {
          isActive: true,
        },
      }),
    );
  }
}

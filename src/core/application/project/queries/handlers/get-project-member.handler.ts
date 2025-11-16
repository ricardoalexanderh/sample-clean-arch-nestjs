import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetProjectMemberQuery } from '@Application/project/queries/impl/get-project-member.query';
import { ProjectMemberDto } from '@Application/project/dtos/outputs/project-member.dto';

@QueryHandler(GetProjectMemberQuery)
export class GetProjectMemberHandler
  implements IQueryHandler<GetProjectMemberQuery>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) {}

  async execute(query: GetProjectMemberQuery) {
    const { userId, projectId } = query.getProjectMemberQueryParameter;
    const userEntity = await this.prismaRepository.userEntity.findFirstOrThrow({
      where: {
        id: userId,
        isActive: true,
      },
    });

    return this.mapperService.mapArray<ProjectMemberDto, any>(
      ProjectMemberDto,
      await this.prismaRepository.memberEntity.findMany({
        where: {
          projectId: projectId,
          isActive: true,
          user: {
            profileType: userEntity.profileType,
            isActive: true,
          },
        },
        include: {
          user: true,
        },
      }),
    );
  }
}

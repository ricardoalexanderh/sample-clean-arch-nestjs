import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { RatingProjectCommand } from '@Application/project/commands/impl/rating-project.command';
import { ConfigService } from '@nestjs/config';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { Project } from '@Domain/models/project/project.model';

@CommandHandler(RatingProjectCommand)
export class RatingProjectHandler
  implements ICommandHandler<RatingProjectCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: RatingProjectCommand) {
    await this.prismaRepository.$transaction(
      async (tx) => {
        const { projectId, rating, ratingComments, ratingTag, isComplete } =
          command.ratingProjectCommandParameter;

        await tx.projectEntity.update({
          data: {
            rating: rating,
            ratingComments: ratingComments,
            ratingTag: ratingTag,
            ratingDate: new Date(),
            updatedAt: new Date(),
          },
          where: {
            id: projectId,
          },
        });

        if (isComplete) {
          const projectEntity = await tx.projectEntity.update({
            data: {
              projectStatusId: ProjectStatus.ProyekSelesai,
              projectCompletionDate: new Date(),
              updatedAt: new Date(),
            },
            where: {
              id: projectId,
            },
            include: {
              invoice: true,
              job: true,
              projectFile: true,
              userOwner: true,
              userPro: true,
            },
          });

          const ProjectModel = this.publisher.mergeClassContext(Project);
          const projectModel = new ProjectModel(projectEntity);
          projectModel.onRetentionCompleted();
          projectModel.commit();
        }
      },
      {
        maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
        timeout: this.configService.get<number>('app.dbTimeout'),
      },
    );
  }
}

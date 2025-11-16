import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { StopProjectCommand } from '@Application/project/commands/impl/stop-project.command';

@CommandHandler(StopProjectCommand)
export class StopProjectHandler implements ICommandHandler<StopProjectCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: StopProjectCommand) {
    const { projectId, stopReason } = command.stopProjectCommandParameter;

    await this.prismaRepository.projectEntity.update({
      data: {
        stopReason: stopReason,
        isStopRequested: true,
        updatedAt: new Date(),
      },
      where: {
        id: projectId,
      },
    });

    //TODO: Publish Event
    /*const ProjectModel = this.publisher.mergeClassContext(Project);
        const projectModel = new ProjectModel(projectEntity);
        projectModel.onRejected();
        projectModel.commit();*/
  }
}

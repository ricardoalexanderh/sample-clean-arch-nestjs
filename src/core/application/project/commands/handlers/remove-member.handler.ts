import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { RemoveMemberCommand } from '@Application/project/commands/impl/remove-member.command';

@CommandHandler(RemoveMemberCommand)
export class RemoveMemberHandler
  implements ICommandHandler<RemoveMemberCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: RemoveMemberCommand) {
    const { memberId } = command.removeMemberCommandParameter;

    await this.prismaRepository.memberEntity.update({
      data: {
        isActive: false,
        updatedAt: new Date(),
      },
      where: {
        id: memberId,
      },
    });

    //TODO: Publish Event
    /*const ProjectModel = this.publisher.mergeClassContext(Project);
        const projectModel = new ProjectModel(projectEntity);
        projectModel.onRejected();
        projectModel.commit();*/
  }
}

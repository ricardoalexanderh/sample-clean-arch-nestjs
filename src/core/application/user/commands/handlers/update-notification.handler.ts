import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { UpdateNotificationCommand } from '@Application/user/commands/impl/update-notification.command';
import { AuthService } from '@Application/common/interfaces/auth.service';

@CommandHandler(UpdateNotificationCommand)
export class UpdateNotificationHandler
  implements ICommandHandler<UpdateNotificationCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly authService: AuthService,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: UpdateNotificationCommand) {
    const { userId, lastNotificationDateTime } =
      command.updateNotificationCommandParameter;

    await this.prismaRepository.notificationEntity.updateMany({
      data: {
        isRead: true,
        updatedAt: new Date(),
      },
      where: {
        createdAt: {
          lte: lastNotificationDateTime,
        },
        forUserId: userId,
      },
    });

    //TODO: Publish Event
    /*const ProjectModel = this.publisher.mergeClassContext(Project);
        const projectModel = new ProjectModel(projectEntity);
        projectModel.onRejected();
        projectModel.commit();*/
  }
}

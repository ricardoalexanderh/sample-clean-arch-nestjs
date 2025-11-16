import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { UpdateProfileCommand } from '@Application/user/commands/impl/update-profile.command';
import { AuthService } from '@Application/common/interfaces/auth.service';

@CommandHandler(UpdateProfileCommand)
export class UpdateProfileHandler
  implements ICommandHandler<UpdateProfileCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly authService: AuthService,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: UpdateProfileCommand) {
    const { userId, mobilePhone, oldPassword, newPassword } =
      command.updateProfileCommandParameter;

    if (oldPassword && newPassword) {
      await this.authService.changePassword(oldPassword, newPassword);
    }

    await this.prismaRepository.userEntity.update({
      data: {
        mobilePhone,
        updatedAt: new Date(),
      },
      where: {
        id: userId,
      },
    });

    //TODO: Publish Event
    /*const ProjectModel = this.publisher.mergeClassContext(Project);
        const projectModel = new ProjectModel(projectEntity);
        projectModel.onRejected();
        projectModel.commit();*/
  }
}

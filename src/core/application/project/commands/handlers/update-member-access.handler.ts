import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { UpdateMemberAccessCommand } from '@Application/project/commands/impl/update-member-access.command';
import { Project } from '@Domain/models/project/project.model';
import { ProfileType } from '@Domain/common/enums/profile-type.enum';

@CommandHandler(UpdateMemberAccessCommand)
export class UpdateMemberAccessHandler
  implements ICommandHandler<UpdateMemberAccessCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: UpdateMemberAccessCommand) {
    const { userId, memberId, approvalAccess } =
      command.updateMemberAccessCommandParameter;

    await this.prismaRepository.memberEntity.update({
      data: {
        approvalAccess,
        updatedAt: new Date(),
      },
      where: {
        id: memberId,
      },
    });

    if (approvalAccess) {
      const inviter = await this.prismaRepository.userEntity.findFirstOrThrow({
        where: {
          id: userId,
          isActive: true,
        },
      });
      const member = await this.prismaRepository.memberEntity.findFirstOrThrow({
        where: { id: memberId, user: { isActive: true } },
        include: { user: true },
      });
      if (member.user.profileType === ProfileType.Professional) {
        const projectEntity =
          await this.prismaRepository.projectEntity.findFirstOrThrow({
            where: {
              member: { some: { id: memberId } },
            },
            include: {
              userOwner: true,
            },
          });

        const ProjectModel = this.publisher.mergeClassContext(Project);
        const projectModel = new ProjectModel(projectEntity);
        projectModel.onMemberApprovalAccessGranted(member, inviter.name);
        projectModel.commit();
      }
    }
  }
}

import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { RejectQuotationCommand } from '@Application/project/commands/impl/reject-quotation.command';
import { Project } from '@Domain/models/project/project.model';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { ProjectRevisionStatus } from '@Domain/common/enums/project-revision-status.enum';

@CommandHandler(RejectQuotationCommand)
export class RejectQuotationHandler
  implements ICommandHandler<RejectQuotationCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: RejectQuotationCommand) {
    const { projectId, notes } = command.rejectQuotationCommandParameter;

    const existingProject =
      await this.prismaRepository.projectEntity.findUnique({
        where: { id: projectId },
      });

    if (
      existingProject.projectAddRevisionStatusId ===
      ProjectRevisionStatus.MenungguReview
    ) {
      const projectEntity = await this.prismaRepository.projectEntity.update({
        data: {
          projectAddRevisionStatusId: ProjectRevisionStatus.Revisi,
          reviewComments: notes,
          updatedAt: new Date(),
        },
        where: {
          id: projectId,
        },
        include: {
          userOwner: true,
        },
      });

      const ProjectModel = this.publisher.mergeClassContext(Project);
      const projectModel = new ProjectModel(projectEntity);
      projectModel.onAdditionalRejected();
      projectModel.commit();
    } else if (
      existingProject.projectStatusId === ProjectStatus.MenungguReview
    ) {
      const projectEntity = await this.prismaRepository.projectEntity.update({
        data: {
          projectStatusId: ProjectStatus.Revisi,
          reviewComments: notes,
          updatedAt: new Date(),
        },
        where: {
          id: projectId,
        },
      });

      const ProjectModel = this.publisher.mergeClassContext(Project);
      const projectModel = new ProjectModel(projectEntity);
      projectModel.onRejected();
      projectModel.commit();
    }
  }
}

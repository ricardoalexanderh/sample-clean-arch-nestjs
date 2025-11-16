import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { RejectUpdateProgressCommand } from '@Application/project/commands/impl/reject-update-progress.command';
import { ConfigService } from '@nestjs/config';
import { JobCompletionStatus } from '@Domain/common/enums/job-completion-status.enum';
import { Project } from '@Domain/models/project/project.model';

@CommandHandler(RejectUpdateProgressCommand)
export class RejectUpdateProgressHandler
  implements ICommandHandler<RejectUpdateProgressCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: RejectUpdateProgressCommand) {
    await this.prismaRepository.$transaction(
      async (tx) => {
        const { jobId, messageId, name } =
          command.rejectUpdateProgressCommandParameter;

        //TODO: Should be within event handler
        await tx.jobEntity.update({
          data: {
            isApprovalOutstanding: false,
            updatedAt: new Date(),
          },
          where: {
            id: jobId,
          },
        });

        await tx.jobCompletionEntity.updateMany({
          data: {
            jobCompletionStatusId: JobCompletionStatus.Ditolak,
            updatedAt: new Date(),
          },
          where: {
            jobId: jobId,
            messageId: messageId,
          },
        });

        const jobCompletionEntity =
          await tx.jobCompletionEntity.findFirstOrThrow({
            where: {
              jobId,
              messageId,
              isActive: true,
            },
            include: {
              job: true,
            },
          });

        const projectEntity = await tx.projectEntity.findUnique({
          where: {
            id: jobCompletionEntity.job.projectId,
          },
          include: {
            userOwner: true,
            userPro: true,
          },
        });

        const ProjectModel = this.publisher.mergeClassContext(Project);
        const projectModel = new ProjectModel(projectEntity);
        projectModel.onUpdateProgressRejected(jobCompletionEntity, name);
        projectModel.commit();
      },
      {
        maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
        timeout: this.configService.get<number>('app.dbTimeout'),
      },
    );
  }
}

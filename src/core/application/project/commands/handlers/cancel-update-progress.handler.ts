import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { CancelUpdateProgressCommand } from '@Application/project/commands/impl/cancel-update-progress.command';
import { ConfigService } from '@nestjs/config';
import { JobCompletionStatus } from '@Domain/common/enums/job-completion-status.enum';
import { ProgressUpdateAlreadyCompletedException } from '@Application/common/exceptions/progress-update-already-completed.exception';

@CommandHandler(CancelUpdateProgressCommand)
export class CancelUpdateProgressHandler
  implements ICommandHandler<CancelUpdateProgressCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: CancelUpdateProgressCommand) {
    await this.prismaRepository.$transaction(
      async (tx) => {
        const { jobId, messageId } =
          command.cancelUpdateProgressCommandParameter;

        //TODO: Add validation
        const jobCompletion = await tx.jobCompletionEntity.findFirst({
          where: {
            jobId,
            messageId,
          },
        });

        if (
          jobCompletion.jobCompletionStatusId !==
            JobCompletionStatus.MenungguReview ||
          !jobCompletion.isActive
        ) {
          throw new ProgressUpdateAlreadyCompletedException();
        }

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
            isActive: false,
            updatedAt: new Date(),
          },
          where: {
            jobId: jobId,
            messageId: messageId,
          },
        });

        //TODO: Publish Event
        /*const ProjectModel = this.publisher.mergeClassContext(Project);
        const projectModel = new ProjectModel(projectEntity);
        projectModel.onCanceled();
        projectModel.commit();*/
      },
      {
        maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
        timeout: this.configService.get<number>('app.dbTimeout'),
      },
    );
  }
}

import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { UpdateProgressCommand } from '@Application/project/commands/impl/update-progress.command';
import { Prisma } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { ProgressUpdateAlreadyExistsException } from '@Application/common/exceptions/progress-update-already-exists.exception';
import { JobCompletionStatus } from '@Domain/common/enums/job-completion-status.enum';
import { Project } from '@Domain/models/project/project.model';

@CommandHandler(UpdateProgressCommand)
export class UpdateProgressHandler
  implements ICommandHandler<UpdateProgressCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: UpdateProgressCommand) {
    await this.prismaRepository.$transaction(
      async (tx) => {
        const { jobId, messageId, progressPercentage, name } =
          command.updateProgressCommandParameter;

        const progressExist = await tx.jobEntity.findFirst({
          where: {
            id: jobId,
            //TODO: Temporarily disabled
            //isActive: true,
            isApprovalOutstanding: true,
          },
        });

        if (progressExist) {
          throw new ProgressUpdateAlreadyExistsException();
        }

        //TODO: Should be within event handler
        await tx.jobEntity.update({
          data: {
            isApprovalOutstanding: true,
            updatedAt: new Date(),
          },
          where: {
            id: jobId,
          },
        });

        const jobCompletion: Prisma.JobCompletionEntityCreateInput = {
          messageId,
          jobCompletionStatus: {
            connect: {
              id: JobCompletionStatus.MenungguReview,
            },
          },
          job: {
            connect: {
              id: jobId,
            },
          },
          progress: progressPercentage,
        };

        const jobCompletionEntity = await tx.jobCompletionEntity.create({
          data: jobCompletion,
          include: {
            job: true,
          },
        });

        const projectEntity = await tx.projectEntity.findUniqueOrThrow({
          where: {
            id: jobCompletionEntity.job.projectId,
          },
          include: {
            userPro: true,
            userOwner: true,
          },
        });

        const ProjectModel = this.publisher.mergeClassContext(Project);
        const projectModel = new ProjectModel(projectEntity);
        projectModel.onUpdateProgressRequested(jobCompletionEntity, name);
        projectModel.commit();
      },
      {
        maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
        timeout: this.configService.get<number>('app.dbTimeout'),
      },
    );
  }
}

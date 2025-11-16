import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { ApproveUpdateProgressCommand } from '@Application/project/commands/impl/approve-update-progress.command';
import { ConfigService } from '@nestjs/config';
import { JobCompletionStatus } from '@Domain/common/enums/job-completion-status.enum';
import { JobStatus } from '@Domain/common/enums/job-status.enum';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { Project } from '@Domain/models/project/project.model';

@CommandHandler(ApproveUpdateProgressCommand)
export class ApproveUpdateProgressHandler
  implements ICommandHandler<ApproveUpdateProgressCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: ApproveUpdateProgressCommand) {
    await this.prismaRepository.$transaction(
      async (tx) => {
        const { projectId, jobId, messageId, name } =
          command.approveUpdateProgressCommandParameter;

        let jobCompletionEntity = await tx.jobCompletionEntity.findFirstOrThrow(
          {
            where: {
              jobId,
              messageId,
              isActive: true,
            },
          },
        );

        //TODO: Should be within event handler
        await tx.jobEntity.update({
          data: {
            isApprovalOutstanding: false,
            progress: jobCompletionEntity.progress,
            jobStatusId:
              jobCompletionEntity.progress.toNumber() >= 100
                ? JobStatus.Selesai
                : JobStatus.Berjalan,
            updatedAt: new Date(),
          },
          where: {
            id: jobId,
          },
        });

        await tx.jobCompletionEntity.updateMany({
          data: {
            jobCompletionStatusId: JobCompletionStatus.Disetujui,
            updatedAt: new Date(),
          },
          where: {
            jobId: jobId,
            messageId: messageId,
          },
        });

        let projectEntity = await tx.projectEntity.findUnique({
          where: {
            id: projectId,
          },
        });

        const jobs = await tx.jobEntity.findMany({
          where: { projectId: projectId },
        });

        const totalProjectAmountWithPPN = +projectEntity.totalAmount.add(
          projectEntity.ppnAmount,
        );
        const totalProgressAmount = jobs.reduce((accumulator, object) => {
          return (
            accumulator +
            +object.amount
              .add(object.ppnAmount)
              .mul(object.progress)
              .div(100)
              .toFixed(1)
          );
        }, 0);
        let updatedProgress = +(
          (totalProgressAmount / totalProjectAmountWithPPN) *
          100
        ).toFixed(1);
        if (updatedProgress > 100) updatedProgress = 100;

        const hasRetention =
          projectEntity.retentionDurationInMonths &&
          projectEntity.retentionDurationInMonths > 0
            ? true
            : false;

        //TODO: Should be within event handler
        projectEntity = await tx.projectEntity.update({
          data: {
            progress: updatedProgress,
            progressAmount: totalProgressAmount,
            projectStatusId:
              updatedProgress >= 100
                ? hasRetention
                  ? ProjectStatus.Retensi
                  : ProjectStatus.ProyekSelesai
                : ProjectStatus.ProyekBerjalan,
            projectCompletionDate: updatedProgress >= 100 ? new Date() : null,
            retentionStartDate:
              updatedProgress >= 100 && hasRetention ? new Date() : null,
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

        jobCompletionEntity = await tx.jobCompletionEntity.findFirstOrThrow({
          where: {
            jobId,
            messageId,
            isActive: true,
          },
          include: {
            job: true,
          },
        });

        const ProjectModel = this.publisher.mergeClassContext(Project);
        const projectModel = new ProjectModel(projectEntity);
        projectModel.onUpdateProgressApproved(jobCompletionEntity, name);

        //Project Completed
        if (updatedProgress >= 100 && !hasRetention) {
          //const ProjectModel = this.publisher.mergeClassContext(Project);
          //const projectModel = new ProjectModel(projectEntity);
          projectModel.onCompleted();
        } else if (updatedProgress >= 100 && hasRetention) {
          //const ProjectModel = this.publisher.mergeClassContext(Project);
          //const projectModel = new ProjectModel(projectEntity);
          projectModel.onRetentionStarted();
        }

        projectModel.commit();
      },
      {
        maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
        timeout: this.configService.get<number>('app.dbTimeout'),
      },
    );
  }
}

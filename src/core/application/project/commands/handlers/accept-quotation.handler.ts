import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { AcceptQuotationCommand } from '@Application/project/commands/impl/accept-quotation.command';
import { Project } from '@Domain/models/project/project.model';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { ProjectRevisionStatus } from '@Domain/common/enums/project-revision-status.enum';
import { ConfigService } from '@nestjs/config';

@CommandHandler(AcceptQuotationCommand)
export class AcceptQuotationHandler
  implements ICommandHandler<AcceptQuotationCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: AcceptQuotationCommand) {
    const { projectId } = command.acceptQuotationCommandParameter;

    const existingProject =
      await this.prismaRepository.projectEntity.findUnique({
        where: { id: projectId },
      });

    if (
      existingProject.projectAddRevisionStatusId ===
      ProjectRevisionStatus.MenungguReview
    ) {
      await this.prismaRepository.$transaction(
        async (tx) => {
          const additionalJobs = await tx.additionalJobEntity.findMany({
            where: {
              projectId,
            },
          });
          const jobsArray = additionalJobs.map(
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            ({ id, ...keepAttrs }) => keepAttrs,
          );
          await tx.jobEntity.createMany({ data: jobsArray });
          await tx.additionalJobEntity.deleteMany({
            where: { projectId },
          });

          const additionalInvoices = await tx.additionalInvoiceEntity.findMany({
            where: {
              projectId,
            },
          });
          for (const additionalInvoice of additionalInvoices) {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { id: _, ...invoiceToBeInserted } = additionalInvoice;
            const insertedInvoice = await tx.invoiceEntity.create({
              data: invoiceToBeInserted,
            });
            const additionalPaymentStages =
              await tx.additionalPaymentStageEntity.findMany({
                where: {
                  invoiceId: additionalInvoice.id,
                },
              });
            additionalPaymentStages.map(
              (paymentStage) => (paymentStage.invoiceId = insertedInvoice.id),
            );
            for (const additionalPaymentStage of additionalPaymentStages) {
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
              const { id: _, ...paymentStageToBeInserted } =
                additionalPaymentStage;
              const insertedPaymentStage = await tx.paymentStageEntity.create({
                data: paymentStageToBeInserted,
              });
              const additionalPaymentStageVas =
                await tx.additionalPaymentStageVaEntity.findMany({
                  where: {
                    paymentStageId: additionalPaymentStage.id,
                  },
                });
              additionalPaymentStageVas.map(
                (paymentStageVa) =>
                  (paymentStageVa.paymentStageId = insertedPaymentStage.id),
              );
              const additionalPaymentStageVasArray =
                additionalPaymentStageVas.map(
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  ({ id, ...keepAttrs }) => keepAttrs,
                );
              await tx.paymentStageVaEntity.createMany({
                data: additionalPaymentStageVasArray,
              });
              await tx.additionalPaymentStageVaEntity.deleteMany({
                where: { paymentStageId: additionalPaymentStage.id },
              });
            }

            await tx.additionalPaymentStageEntity.deleteMany({
              where: { invoiceId: additionalInvoice.id },
            });
          }

          await tx.additionalInvoiceEntity.deleteMany({ where: { projectId } });

          const additionalFiles = await tx.additionalProjectFileEntity.findMany(
            {
              where: {
                projectId,
              },
            },
          );
          const additionalFilesArray = additionalFiles.map(
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            ({ id, ...keepAttrs }) => keepAttrs,
          );
          await tx.projectFileEntity.createMany({
            data: additionalFilesArray,
          });
          await tx.additionalProjectFileEntity.deleteMany({
            where: { projectId },
          });

          const jobs = await tx.jobEntity.findMany({
            where: { projectId: projectId },
          });
          const jobsAggregate = await tx.jobEntity.aggregate({
            _sum: {
              amount: true,
            },
            where: {
              projectId,
            },
          });

          const totalAmount = +jobsAggregate._sum.amount;
          const totalPpnAmount = +(
            (existingProject.ppnPercentage.toNumber() *
              +jobsAggregate._sum.amount.toFixed(2)) /
            100
          ).toFixed(2);
          const totalPphAmount = +(
            (existingProject.pphPercentage.toNumber() *
              +jobsAggregate._sum.amount.toFixed(2)) /
            100
          ).toFixed(2);
          const totalAmountAfterTax =
            +jobsAggregate._sum.amount.toFixed(2) +
            totalPpnAmount -
            totalPphAmount;

          const totalProjectAmountWithPPN = totalAmount + totalPpnAmount;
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
          const updatedProgress = +(
            (totalProgressAmount / totalProjectAmountWithPPN) *
            100
          ).toFixed(1);

          const projectEntity = await tx.projectEntity.update({
            data: {
              projectAddRevisionStatusId: ProjectRevisionStatus.Disetujui,
              projectStatusId: ProjectStatus.ProyekBerjalan,
              retentionStartDate: null,
              projectCompletionDate: null,
              totalAmount,
              ppnAmount: totalPpnAmount,
              pphAmount: totalPphAmount,
              totalAmountAfterTax,
              progress: updatedProgress,
              progressAmount: totalProgressAmount,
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
          projectModel.onAdditionalAccepted(additionalInvoices);
          projectModel.commit();
        },
        {
          maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
          timeout: this.configService.get<number>('app.dbTimeout'),
        },
      );
    } else if (
      existingProject.projectStatusId === ProjectStatus.MenungguReview
    ) {
      const projectEntity = await this.prismaRepository.projectEntity.update({
        data: {
          projectStatusId: ProjectStatus.ProyekBerjalan,
          spkApprovedDate: new Date(),
          updatedAt: new Date(),
        },
        where: {
          id: projectId,
        },
        include: {
          invoice: true,
          userOwner: true,
          userPro: true,
        },
      });

      const ProjectModel = this.publisher.mergeClassContext(Project);
      const projectModel = new ProjectModel(projectEntity);
      projectModel.onAccepted();
      projectModel.commit();
    }
  }
}

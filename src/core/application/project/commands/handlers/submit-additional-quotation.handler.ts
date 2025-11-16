import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { AdditionalInvoiceEntity, Prisma } from '@prisma/client';
import { Project } from '@Domain/models/project/project.model';
import { InvoiceStatus } from '@Domain/common/enums/invoice-status.enum';
import { JobStatus } from '@Domain/common/enums/job-status.enum';
import { FileStorageService } from '@Application/common/interfaces/file-storage.service';
import { ChatService } from '@Application/common/interfaces/chat.service';
import { nanoid } from 'nanoid';
import { ConfigService } from '@nestjs/config';
import { SubmitAdditionalQuotationCommand } from '@Application/project/commands/impl/submit-additional-quotation.command';
import { PrismaTransaction } from '@Application/common/type-aliases/prisma-transaction.type-alias';
import { ProjectRevisionStatus } from '@Domain/common/enums/project-revision-status.enum';
import { ProjectIsInRevisionException } from '@Application/common/exceptions/project-is-in-revision.exception';

//TODO: Refactor: Calculation should be within domain model, helper method should be within domain model, should become an interactor and call other commands
@CommandHandler(SubmitAdditionalQuotationCommand)
export class SubmitAdditionalQuotationHandler
  implements ICommandHandler<SubmitAdditionalQuotationCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
    private readonly fileStorageService: FileStorageService,
    private readonly chatService: ChatService,
    private readonly configService: ConfigService,
  ) { }

  generateInvoiceNumber(profileId: number): string {
    const profileIdStr = profileId.toString();
    const invoicePrefix =
      profileIdStr.length < 4
        ? profileIdStr
        : profileIdStr.substring(profileIdStr.length - 3);
    const invoiceNumber = 'I' + invoicePrefix + String(new Date().getTime());

    return invoiceNumber;
  }

  async deleteExistingProjectAdditionalDetails(
    prismaTransaction: PrismaTransaction,
    projectId: number,
    documentFilenames: string[] = [],
  ) {
    await prismaTransaction.additionalJobEntity.deleteMany({
      where: {
        projectId: projectId,
      },
    });

    await prismaTransaction.additionalPaymentStageVaEntity.deleteMany({
      where: {
        additionalPaymentStage: {
          additionalInvoice: {
            projectId: projectId,
          },
        },
      },
    });

    await prismaTransaction.additionalPaymentStageEntity.deleteMany({
      where: {
        additionalInvoice: {
          projectId: projectId,
        },
      },
    });

    await prismaTransaction.additionalInvoiceEntity.deleteMany({
      where: {
        projectId: projectId,
      },
    });

    const existingDocuments =
      await prismaTransaction.additionalProjectFileEntity.findMany({
        where: {
          projectId: projectId,
        },
      });

    for (const existingDocument of existingDocuments) {
      if (!documentFilenames.includes(existingDocument.fileName)) {
        await prismaTransaction.additionalProjectFileEntity.delete({
          where: {
            id: existingDocument.id,
          },
        });
      }
    }
  }

  async execute(command: SubmitAdditionalQuotationCommand) {
    await this.prismaRepository.$transaction(
      async (tx) => {
        const params = command.submitAdditionalQuotationCommandParameter;

        const existingProject = await tx.projectEntity.findUnique({
          where: { id: params.projectId },
        });

        if (
          existingProject.projectAddRevisionStatusId ===
          ProjectRevisionStatus.MenungguReview ||
          existingProject.projectReduceRevisionStatusId ===
          ProjectRevisionStatus.MenungguReview ||
          existingProject.projectReduceRevisionStatusId ===
          ProjectRevisionStatus.Revisi
        ) {
          throw new ProjectIsInRevisionException();
        }

        await this.deleteExistingProjectAdditionalDetails(
          tx,
          params.projectId,
          params.documents.filter((m) => !m.base64File).map((m) => m.fileName),
        );

        const proUser = await tx.userEntity.findFirstOrThrow({
          where: {
            id: params.userId,
            isActive: true,
          },
        });

        const invoices: AdditionalInvoiceEntity[] = [];
        const maxTermNumber = await tx.invoiceEntity.aggregate({
          _max: {
            termNumber: true,
          },
          where: {
            projectId: params.projectId,
          },
        });
        let currentPaymentTermNumber = maxTermNumber._max.termNumber + 1;
        for (const paymentTerm of params.paymentTerms) {
          const ppnAmount = +(
            (existingProject.ppnPercentage.toNumber() * paymentTerm.amount) /
            100
          ).toFixed(2);
          const pphAmount = +(
            (existingProject.pphPercentage.toNumber() * paymentTerm.amount) /
            100
          ).toFixed(2);
          const amountAfterTax = paymentTerm.amount + ppnAmount - pphAmount;
          const invoiceEntityCreate: Prisma.AdditionalInvoiceEntityCreateInput =
          {
            amount: paymentTerm.amount,
            ppnAmount: ppnAmount,
            pphAmount: pphAmount,
            amountAfterTax: amountAfterTax,
            authToken: nanoid(18),
            invoiceDate: new Date(),
            invoiceNumber: this.generateInvoiceNumber(
              proUser.arsitagProfileId,
            ),
            invoiceStatus: {
              connect: {
                id: InvoiceStatus.MenungguPembayaran,
              },
            },
            termNumber: currentPaymentTermNumber,//paymentTerm.termNumber,
            project: {
              connect: {
                id: params.projectId,
              },
            },
          };

          const invoiceEntity = await tx.additionalInvoiceEntity.create({
            data: invoiceEntityCreate,
          });

          invoices.push(invoiceEntity);
          currentPaymentTermNumber++;
        }

        let index = 0;
        for (const invoice of invoices) {
          const paymentStageEntityCreate: Prisma.AdditionalPaymentStageEntityCreateInput =
          {
            amount: invoice.amount,
            ppnAmount: invoice.ppnAmount,
            pphAmount: invoice.pphAmount,
            amountAfterTax: invoice.amountAfterTax,
            additionalInvoice: {
              connect: {
                id: invoice.id,
              },
            },
            invoiceStatus: {
              connect: {
                id: invoice.invoiceStatusId,
              },
            },
            stageNumber: 1, //Always 1st stage
            uniqueAmount: invoice.amountAfterTax.add(
              Math.floor(100 + Math.random() * 900),
            ),
          };

          const paymentStageEntity =
            await tx.additionalPaymentStageEntity.create({
              data: paymentStageEntityCreate,
            });

          for (const va of params.paymentTerms[index].virtualAccounts) {
            const paymentStageVaEntityCreate: Prisma.AdditionalPaymentStageVaEntityCreateInput =
            {
              vaNumber: va.vaNumber,
              additionalPaymentStage: {
                connect: {
                  id: paymentStageEntity.id,
                },
              },
              vaBank: {
                connect: {
                  id: va.bankId,
                },
              },
            };

            await tx.additionalPaymentStageVaEntity.create({
              data: paymentStageVaEntityCreate,
            });
          }

          index++;
        }

        for (const job of params.jobs) {
          const ppnAmount = +(
            (existingProject.ppnPercentage.toNumber() * job.amount) /
            100
          ).toFixed(2);

          const members = await tx.memberEntity.findMany({
            where: {
              projectId: params.projectId,
            },
          });

          const roomId = await this.chatService.createGroupRoom(
            `${existingProject.projectName} ${job.name}`,
            proUser.id,
            [existingProject.ownerId, ...members.map(m => m.userId)],
          );
          const jobEntityCreate: Prisma.AdditionalJobEntityCreateInput = {
            chatRoomId: roomId,
            amount: job.amount,
            ppnAmount: ppnAmount,
            jobName: job.name,
            jobNumber: job.jobNumber,
            jobStatus: {
              connect: {
                id: JobStatus.Berjalan,
              },
            },
            project: {
              connect: {
                id: params.projectId,
              },
            },
            jobDescription: job.description,
          };

          await tx.additionalJobEntity.create({ data: jobEntityCreate });
        }

        for (const document of params.documents) {
          if (document.base64File) {
            const fileUri = await this.fileStorageService.saveFile(
              params.projectId,
              document.fileName,
              document.base64File,
            );
            const projectFileEntityCreate: Prisma.AdditionalProjectFileEntityCreateInput =
            {
              project: {
                connect: {
                  id: params.projectId,
                },
              },
              fileName: document.fileName,
              fileUri: fileUri,
            };

            await tx.additionalProjectFileEntity.create({
              data: projectFileEntityCreate,
            });
          }
        }

        await tx.projectEntity.update({
          where: { id: params.projectId },
          data: {
            projectAddRevisionStatusId: ProjectRevisionStatus.MenungguReview,
            revisionNotes: params.notes,
            reviewComments: '',
            updatedAt: new Date(),
          },
        });

        const projectEntity = await tx.projectEntity.findUnique({
          where: {
            id: params.projectId,
          },
          include: {
            invoice: true,
            job: true,
            projectFile: true,
            userOwner: true,
            userPro: true,
          },
        });

        const ProjectModel = this.publisher.mergeClassContext(Project);
        const projectModel = new ProjectModel(projectEntity);
        projectModel.onAdditionalSubmitted();
        projectModel.commit();
      },
      {
        maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
        timeout: this.configService.get<number>('app.dbTimeout'),
      },
    );
  }
}

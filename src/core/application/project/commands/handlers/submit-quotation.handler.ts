import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { InvoiceEntity, Prisma } from '@prisma/client';
import { SubmitQuotationCommand } from '@Application/project/commands/impl/submit-quotation.command';
import { Project } from '@Domain/models/project/project.model';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { InvoiceStatus } from '@Domain/common/enums/invoice-status.enum';
import { JobStatus } from '@Domain/common/enums/job-status.enum';
import { ProfileType } from '@Domain/common/enums/profile-type.enum';
import { FileStorageService } from '@Application/common/interfaces/file-storage.service';
import { ChatService } from '@Application/common/interfaces/chat.service';
import { FeeService } from '@Application/common/interfaces/fee.service';
import { nanoid } from 'nanoid';
import { ConfigService } from '@nestjs/config';
import { PrismaTransaction } from '@Application/common/type-aliases/prisma-transaction.type-alias';
import { getAlternativePhoneFormat } from '@Application/common/utils/phone-number.util';

//TODO: Refactor: Calculation should be within domain model, helper method should be within domain model, should become an interactor and call other commands
@CommandHandler(SubmitQuotationCommand)
export class SubmitQuotationHandler
  implements ICommandHandler<SubmitQuotationCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
    private readonly fileStorageService: FileStorageService,
    private readonly chatService: ChatService,
    private readonly feeService: FeeService,
    private readonly configService: ConfigService,
  ) {}

  isFirstPaymentTerm(termNumber: number): boolean {
    return termNumber === 1;
  }

  generateInvoiceNumber(profileId: number): string {
    const profileIdStr = profileId.toString();
    const invoicePrefix =
      profileIdStr.length < 4
        ? profileIdStr
        : profileIdStr.substring(profileIdStr.length - 3);
    const invoiceNumber = 'I' + invoicePrefix + String(new Date().getTime());

    return invoiceNumber;
  }

  async deleteExistingProjectDetails(
    prismaTransaction: PrismaTransaction,
    projectId: number,
    documentFilenames: string[] = [],
  ) {
    await prismaTransaction.jobEntity.deleteMany({
      where: {
        projectId: projectId,
      },
    });

    await prismaTransaction.paymentStageVaEntity.deleteMany({
      where: {
        paymentStage: {
          invoice: {
            projectId: projectId,
          },
        },
      },
    });

    await prismaTransaction.paymentStageEntity.deleteMany({
      where: {
        invoice: {
          projectId: projectId,
        },
      },
    });

    await prismaTransaction.invoiceEntity.deleteMany({
      where: {
        projectId: projectId,
      },
    });

    const existingDocuments =
      await prismaTransaction.projectFileEntity.findMany({
        where: {
          projectId: projectId,
        },
      });

    for (const existingDocument of existingDocuments) {
      if (!documentFilenames.includes(existingDocument.fileName)) {
        await prismaTransaction.projectFileEntity.delete({
          where: {
            id: existingDocument.id,
          },
        });
      }
    }
  }

  async execute(command: SubmitQuotationCommand) {
    await this.prismaRepository.$transaction(
      async (tx) => {
        const params = command.submitQuotationCommandParameter;

        if (params.projectId) {
          await this.deleteExistingProjectDetails(
            tx,
            params.projectId,
            params.documents
              .filter((m) => !m.base64File)
              .map((m) => m.fileName),
          );
        }

        //Calculate total amount from Job list
        const totalAmount = params.jobs.reduce((accumulator, object) => {
          return accumulator + object.amount;
        }, 0);

        const proUser = await tx.userEntity.findFirstOrThrow({
          where: {
            id: params.userId,
            isActive: true,
          },
        });

        const feeResult = await this.feeService.getFee(
          proUser.email,
          totalAmount,
        );

        const alternativePhone = getAlternativePhoneFormat(params.ownerMobilePhone);

        let ownerUser = await tx.userEntity.findFirst({
          where: {
            OR: [
              { mobilePhone: params.ownerMobilePhone },
              { mobilePhone: alternativePhone },
              { email: params.ownerEmail },
            ],
            isActive: true,
            profileType: ProfileType.HomeOwner,
          },
        });

        if (!ownerUser) {
          ownerUser = await tx.userEntity.create({
            data: {
              email: params.ownerEmail,
              mobilePhone: params.ownerMobilePhone,
              name: params.ownerName,
              profileType: ProfileType.HomeOwner,
            },
          });
        }

        await this.chatService.upsertUser(proUser.id, proUser.name);
        await this.chatService.upsertUser(ownerUser.id, ownerUser.name);

        const totalPpnAmount = +(
          (params.ppnPercentage * totalAmount) /
          100
        ).toFixed(2);
        const totalPphAmount = +(
          (params.pphPercentage * totalAmount) /
          100
        ).toFixed(2);
        const totalAmountAfterTax =
          totalAmount + totalPpnAmount - totalPphAmount;
        const newData: Prisma.ProjectEntityCreateInput = {
          buildingArea: params.buildingArea,
          location: params.locationAddress,
          locationLat: params.locationLat,
          locationLong: params.locationLong,
          pphAmount: totalPphAmount,
          pphPercentage: params.pphPercentage,
          ppnAmount: totalPpnAmount,
          ppnPercentage: params.ppnPercentage,
          projectName: params.projectName,
          projectPurpose: {
            connect: {
              id: params.projectPurposeId,
            },
          },
          projectStatus: {
            connect: {
              id: ProjectStatus.MenungguReview,
            },
          },
          projectType: {
            connect: {
              id: params.projectTypeId,
            },
          },
          retentionDurationInMonths: params.retentionDurationInMonths,
          retentionPercentage: params.retentionPercentage,
          totalAmount: totalAmount,
          totalAmountAfterTax: totalAmountAfterTax,
          uniqueName: params.projectName + '_' + Math.floor(Math.random() * 8999 + 1000).toString(),
          userOwner: {
            connect: {
              id: ownerUser.id,
            },
          },
          userPro: {
            connect: {
              id: params.userId,
            },
          },
          authToken: '',
          feePercentage: feeResult.feePercentage,
          tier: feeResult.tier,
        };
        const updatedData: Prisma.ProjectEntityUpdateInput = {
          ...newData,
          reviewComments: '',
          projectStatus: {
            connect: {
              id: ProjectStatus.MenungguReview,
            },
          },
        };

        const newProjectEntity = await tx.projectEntity.upsert({
          create: newData,
          update: updatedData,
          where: {
            id: params.projectId ? params.projectId : 0,
          },
        });

        const invoices: InvoiceEntity[] = [];
        let paymentTermNumber: number = 1;
        for (const paymentTerm of params.paymentTerms) {
          const ppnAmount = +(
            (params.ppnPercentage * paymentTerm.amount) /
            100
          ).toFixed(2);
          const pphAmount = +(
            (params.pphPercentage * paymentTerm.amount) /
            100
          ).toFixed(2);
          const amountAfterTax = paymentTerm.amount + ppnAmount - pphAmount;
          const invoiceEntityCreate: Prisma.InvoiceEntityCreateInput = {
            amount: paymentTerm.amount,
            ppnAmount: ppnAmount,
            pphAmount: pphAmount,
            amountAfterTax: amountAfterTax,
            authToken: nanoid(18),
            invoiceDate: this.isFirstPaymentTerm(paymentTermNumber)//this.isFirstPaymentTerm(paymentTerm.termNumber)
              ? new Date()
              : null,
            invoiceNumber: this.generateInvoiceNumber(proUser.arsitagProfileId),
            invoiceStatus: {
              connect: {
                id: this.isFirstPaymentTerm(paymentTermNumber)//this.isFirstPaymentTerm(paymentTerm.termNumber)
                  ? InvoiceStatus.MenungguPembayaran
                  : InvoiceStatus.BelumAktif,
              },
            },
            termNumber: paymentTermNumber,//paymentTerm.termNumber,
            project: {
              connect: {
                id: newProjectEntity.id,
              },
            },
          };

          const invoiceEntity = await tx.invoiceEntity.create({
            data: invoiceEntityCreate,
          });

          invoices.push(invoiceEntity);
          paymentTermNumber++;
        }

        let index = 0;
        for (const invoice of invoices) {
          const paymentStageEntityCreate: Prisma.PaymentStageEntityCreateInput =
          {
            amount: invoice.amount,
            ppnAmount: invoice.ppnAmount,
            pphAmount: invoice.pphAmount,
            amountAfterTax: invoice.amountAfterTax,
            invoice: {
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

          const paymentStageEntity = await tx.paymentStageEntity.create({
            data: paymentStageEntityCreate,
          });

          for (const va of params.paymentTerms[index].virtualAccounts) {
            const paymentStageVaEntityCreate: Prisma.PaymentStageVaEntityCreateInput =
            {
              vaNumber: va.vaNumber,
              paymentStage: {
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

            await tx.paymentStageVaEntity.create({
              data: paymentStageVaEntityCreate,
            });
          }

          index++;
        }

        for (const job of params.jobs) {
          const ppnAmount = +(
            (params.ppnPercentage * job.amount) /
            100
          ).toFixed(2);

          const roomId = await this.chatService.createGroupRoom(
            `${params.projectName} ${job.name}`,
            proUser.id,
            [ownerUser.id],
          );
          const jobEntityCreate: Prisma.JobEntityCreateInput = {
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
                id: newProjectEntity.id,
              },
            },
            jobDescription: job.description,
          };

          await tx.jobEntity.create({ data: jobEntityCreate });
        }

        for (const document of params.documents) {
          if (document.base64File) {
            const fileUri = await this.fileStorageService.saveFile(
              newProjectEntity.id,
              document.fileName,
              document.base64File,
            );
            const projectFileEntityCreate: Prisma.ProjectFileEntityCreateInput =
            {
              project: {
                connect: {
                  id: newProjectEntity.id,
                },
              },
              fileName: document.fileName,
              fileUri: fileUri,
            };

            await tx.projectFileEntity.create({
              data: projectFileEntityCreate,
            });
          }
        }

        const projectEntity = await tx.projectEntity.findUnique({
          where: {
            id: newProjectEntity.id,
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
        if (params.projectId) {
          projectModel.onResubmitted();
        } else {
          projectModel.onCreated();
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

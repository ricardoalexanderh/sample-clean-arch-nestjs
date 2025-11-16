import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetInProgressHOQuery } from '@Application/project/queries/impl/get-in-progress-ho.query';
import { HOOverviewDto } from '@Application/project/dtos/outputs/ho-overview.dto';
import { InvoiceStatus } from '@Domain/common/enums/invoice-status.enum';
import { JobCompletionStatus } from '@Domain/common/enums/job-completion-status.enum';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { ProjectRevisionStatus } from '@Domain/common/enums/project-revision-status.enum';
import { Logger } from '@nestjs/common';

@QueryHandler(GetInProgressHOQuery)
export class GetInProgressHOHandler
  implements IQueryHandler<GetInProgressHOQuery> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) { }

  async execute(query: GetInProgressHOQuery) {
    const { userId } = query.getInProgressHOQueryParameter;

    const data: any = await this.prismaRepository.projectEntity.findMany({
      where: {
        OR: [
          { ownerId: userId },
          {
            member: {
              some: { userId: userId, isActive: true, isApprove: true },
            },
          },
        ],
        isActive: true,
        AND: [
          {
            OR: [
              { projectStatusId: { not: ProjectStatus.ProyekSelesai } },
              {
                projectAddRevisionStatusId:
                  ProjectRevisionStatus.MenungguReview,
              },
              {
                projectAddRevisionStatusId: ProjectRevisionStatus.Revisi,
              },
            ],
          },
        ],
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        invoice: {
          where: {
            OR: [
              { invoiceStatusId: InvoiceStatus.MenungguPembayaran },
              {
                AND: [
                  { invoiceStatusId: InvoiceStatus.Terbayar },
                  { rating: null },
                  { termNumber: { gt: 1 } },
                ],
              },
            ],
          },
          include: {
            paymentStage: {
              where: {
                paymentStageStatusId: InvoiceStatus.MenungguPembayaran,
                isActive: true,
              },
              include: {
                invoiceStatus: true,
              },
            },
            invoiceStatus: true,
          },
        },
        projectStatus: true,
        userPro: true,
        job: {
          /*where: {
            //TODO: Temporarily disabled
            //isActive: true,
            isApprovalOutstanding: true,
          },*/
          include: {
            jobCompletion: {
              where: {
                isActive: true,
                jobCompletionStatusId: JobCompletionStatus.MenungguReview,
              },
              include: {
                job: true,
                jobCompletionStatus: true,
              },
            },
          },
        },
        projectAddRevisionStatus: true,
        additionalJob: true,
        additionalInvoice: {
          include: {
            additionalPaymentStage: {
              include: {
                additionalPaymentStageVa: true,
              },
            },
          },
        },
        additionalProjectFile: true,
        member: {
          where: {
            userId,
            isActive: true,
          },
        },
      },
    });

    for (const project of data) {
      if (project.invoice) {
        const invoiceCount = await this.prismaRepository.invoiceEntity.count({
          where: {
            projectId: project.id,
          },
        });

        for (let index = 0; index < project.invoice.length; index++) {
          //TODO: Is this for handling isNeedRating? If yes, than add the status check
          if (
            project.invoice[index].termNumber === invoiceCount &&
            project.invoice[index].invoiceStatusId === InvoiceStatus.Terbayar
          ) {
            project.invoice.splice(index, 1);
          }
        }
      }
    }
    //Assign additionalRevision to root data so it enables data mapping
    data.forEach((row) => {
      row.projectAddRevisionStatusId === ProjectRevisionStatus.MenungguReview
        ? (row.additionalRevision = row)
        : null;
      row.outstandingApprovalJob = row.job.filter(
        (data) => data.isApprovalOutstanding === true,
      );
    });
    const results = this.mapperService.mapArray<HOOverviewDto, any>(
      HOOverviewDto,
      data,
    );

    for (const data of results) {
      if (data.ownerUserId === userId) {
        data.approvalAccess = true;
      }
    }

    return results;
  }
}

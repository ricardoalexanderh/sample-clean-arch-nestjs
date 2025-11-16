import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { MapperService } from '@Application/common/interfaces/mapper.service';
import { GetCompletedHOQuery } from '@Application/project/queries/impl/get-completed-ho.query';
import { HOOverviewDto } from '@Application/project/dtos/outputs/ho-overview.dto';
import { InvoiceStatus } from '@Domain/common/enums/invoice-status.enum';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { ProjectRevisionStatus } from '@Domain/common/enums/project-revision-status.enum';

@QueryHandler(GetCompletedHOQuery)
export class GetCompletedHOHandler
  implements IQueryHandler<GetCompletedHOQuery> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly mapperService: MapperService,
  ) { }

  async execute(query: GetCompletedHOQuery) {
    const { userId } = query.getCompletedHOQueryParameter;

    const data = await this.prismaRepository.projectEntity.findMany({
      where: {
        OR: [
          { ownerId: userId },
          {
            member: {
              some: { userId: userId, isActive: true, isApprove: true },
            },
          },
        ],
        projectStatusId: ProjectStatus.ProyekSelesai,
        isActive: true,
        AND: [
          {
            OR: [
              { projectAddRevisionStatusId: null },
              {
                AND: [
                  {
                    projectAddRevisionStatusId: { not: null },
                  },
                  {
                    projectAddRevisionStatusId: {
                      not:
                        ProjectRevisionStatus.MenungguReview,
                    },
                  },
                  {
                    projectAddRevisionStatusId: {
                      not: ProjectRevisionStatus.Revisi,
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        job: true,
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

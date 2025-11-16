import { ClickAction } from '@Application/common/enums/click-action.enum';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { InvoiceStatus } from '@Domain/common/enums/invoice-status.enum';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import * as moment from 'moment';

@Injectable()
export class PaymentReminderH1Cron {
  private readonly logger = new Logger(PaymentReminderH1Cron.name);

  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_6AM, { timeZone: 'Asia/Jakarta' })
  async runCron() {
    this.logger.log('Run PaymentReminderH1Cron');

    try {
      const outstandingInvoices =
        await this.prismaRepository.invoiceEntity.findMany({
          where: {
            invoiceStatusId: InvoiceStatus.MenungguPembayaran,
          },
          include: {
            project: {
              include: {
                userOwner: true,
              },
            },
          },
        });
      
      const formatter = new Intl.NumberFormat('id-ID', {
        style: 'decimal',
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      });

      const h1OutstandingInvoices = outstandingInvoices.filter(
        (data) =>
          moment(data.invoiceDate).add(1, 'days').format('DD MM YYYY') ===
          moment().format('DD MM YYYY'),
      );
      for (const outstandingInvoice of h1OutstandingInvoices) {
        await this.pushNotificationService.sendNotification(
          outstandingInvoice.project.ownerId,
          'Outstanding Invoice',
          `Yth ${outstandingInvoice.project.userOwner.name} harap membayarkan invoice Anda ${outstandingInvoice.invoiceNumber} untuk proyek ${outstandingInvoice.project.projectName} sebesar ${formatter.format(+outstandingInvoice.amountAfterTax)}`,
          {
            clickAction: ClickAction.INVOICE_LIST,
            projectId: outstandingInvoice.project.id,
          },
        );

        await this.prismaRepository.notificationEntity.create({
          data: {
            title: 'Outstanding Invoice',
            description: `Yth ${outstandingInvoice.project.userOwner.name} harap membayarkan invoice Anda ${outstandingInvoice.invoiceNumber} untuk proyek ${outstandingInvoice.project.projectName} sebesar ${formatter.format(+outstandingInvoice.amountAfterTax)}`,
            forUserId: outstandingInvoice.project.ownerId,
            projectId: outstandingInvoice.project.id,
          },
        });
      }
    } catch (error) {
      this.logger.error(error);
    }
  }
}

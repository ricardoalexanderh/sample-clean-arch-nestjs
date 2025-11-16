import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendEmailNotificationAcceptAdditionalJobCommand } from '@Application/project/commands/impl/send-email-notification-accept-additional-job.command';
import { Logger } from '@nestjs/common';
import { EmailService } from '@Application/common/interfaces/email.service';
import * as moment from 'moment';

@CommandHandler(SendEmailNotificationAcceptAdditionalJobCommand)
export class SendEmailNotificationAcceptAdditionalJobHandler
  implements ICommandHandler<SendEmailNotificationAcceptAdditionalJobCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly emailService: EmailService,
  ) { }

  async execute(command: SendEmailNotificationAcceptAdditionalJobCommand) {
    try {
      const { userId, projectId, projectName, additionalInvoices } =
        command.sendEmailNotificationAcceptAdditionalJobCommandParameter;

      const formatter = new Intl.NumberFormat('id-ID', {
        style: 'decimal',
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      });

      const projectEntity = await this.prismaRepository.projectEntity.findUnique({
        where: {
          id: projectId,
        },
        include: {
          userOwner: true,
          userPro: true,
        }
      });

      for (const additionalInvoice of additionalInvoices) {
        //Owner
        this.emailService.sendTemplateEmail({
          templateName: 'Additional Job Approved HO',
          recipients: [
            { email: projectEntity.userOwner.email, type: 'to' },
            { email: 'customerservice@arsitag.com', type: 'cc' },
            { email: 'sgomedi@arsitag.com', type: 'cc' },
            { email: 'onadian@arsitag.com', type: 'cc' }
          ],
          subject: `Invoice ${additionalInvoice.termNumber} (#${additionalInvoice.invoiceNumber}) - Pekerjaan Tambahan Proyek ${projectName} - ARSIpro`,
          templateContent: [{
            "name": "professional_name",
            "content": projectEntity.userPro.name,
          }, {
            "name": "ppn",
            "content": projectEntity.ppnPercentage,
          }, {
            "name": "pph",
            "content": projectEntity.pphPercentage,
          }, {
            "name": "project",
            "content": {
              "title": projectName,
              "owner_name": projectEntity.userOwner.name
            },
          }, {
            "name": "invoice",
            "content": {
              "no": additionalInvoice.invoiceNumber,
              "deadline": moment(additionalInvoice.invoiceDate).format('DD MMM YYYY'),
              "gross_amount": formatter.format(additionalInvoice.amountAfterTax),
              "netto_amount": formatter.format(additionalInvoice.amount),
            }
          }],
        });

        //Pro
        this.emailService.sendTemplateEmail({
          templateName: 'Additional Job Approved Pro',
          recipients: [
            { email: projectEntity.userPro.email, type: 'to' },
            { email: 'sgomedi@arsitag.com', type: 'cc' },
            { email: 'onadian@arsitag.com', type: 'cc' },
            { email: 'customerservice@arsitag.com', type: 'cc' },
            { email: 'finance@arsitag.com', type: 'cc' },
            { email: 'releaser@arsitag.com', type: 'cc' },
            { email: 'accounting@arsitag.com', type: 'cc' }
          ],
          subject: `Invoice ${additionalInvoice.termNumber} (#${additionalInvoice.invoiceNumber}) - Pekerjaan Tambahan Proyek ${projectName} Disetujui - ARSIpro`,
          templateContent: [{
            "name": "professional_name",
            "content": projectEntity.userPro.name,
          }, {
            "name": "ppn",
            "content": projectEntity.ppnPercentage,
          }, {
            "name": "pph",
            "content": projectEntity.pphPercentage,
          }, {
            "name": "project",
            "content": {
              "title": projectName,
              "owner_name": projectEntity.userOwner.name
            },
          }, {
            "name": "invoice",
            "content": {
              "no": additionalInvoice.invoiceNumber,
              "deadline": moment(additionalInvoice.invoiceDate).format('DD MMM YYYY'),
              "gross_amount": formatter.format(additionalInvoice.amountAfterTax),
              "netto_amount": formatter.format(additionalInvoice.amount),
            }
          }],
        });
      }
    } catch (error) {
      Logger.log(error);
    }
  }
}

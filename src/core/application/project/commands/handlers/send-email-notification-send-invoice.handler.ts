import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendEmailNotificationSendInvoiceCommand } from '../impl/send-email-notification-send-invoice.command';
import { Logger } from '@nestjs/common';
import { EmailService } from '@Application/common/interfaces/email.service';
import * as moment from 'moment';

@CommandHandler(SendEmailNotificationSendInvoiceCommand)
export class SendEmailNotificationSendInvoiceHandler
  implements ICommandHandler<SendEmailNotificationSendInvoiceCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly emailService: EmailService,
  ) { }

  async execute(command: SendEmailNotificationSendInvoiceCommand) {
    try {
      const { userId, projectId, projectName, uniqueProjectName, termNumber, invoiceNumber, amount, amountAfterTax, dueDate } =
        command.sendEmailNotificationSendInvoiceCommandParameter;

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

      //Email to Owner
      this.emailService.sendTemplateEmail({
        templateName: 'Arsipay_Invoice_HO',
        recipients: [{ email: projectEntity.userOwner.email, type: 'to' }],
        subject: `Invoice ${invoiceNumber} - Proyek ${projectName} - ARSIpro`,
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
            "no": invoiceNumber,
            "deadline": moment(dueDate).format('DD MMM YYYY'),
            "gross_amount": formatter.format(amountAfterTax),
            "netto_amount": formatter.format(amount)
          }
        }],
      });

      //Email to Arsitag Team
      this.emailService.sendTemplateEmail({
        templateName: 'Arsipay_Invoice_HO',
        recipients: [
          { email: 'sgomedi@arsitag.com', type: 'to' },
          { email: 'finance@arsitag.com', type: 'to' },
          { email: 'onadian@arsitag.com', type: 'to' },
          { email: 'vgomedi@arsitag.com', type: 'to' },
          { email: 'accounting@arsitag.com', type: 'to' }
        ],
        subject: `Invoice ${invoiceNumber} - Proyek ${uniqueProjectName} - ARSIpro`,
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
            "title": uniqueProjectName,
            "owner_name": projectEntity.userOwner.name
          },
        }, {
          "name": "invoice",
          "content": {
            "no": invoiceNumber,
            "deadline": moment(dueDate).format('DD MMM YYYY'),
            "gross_amount": formatter.format(amountAfterTax),
            "netto_amount": formatter.format(amount)
          }
        }],
      });

    } catch (error) {
      Logger.log(error);
    }
  }
}

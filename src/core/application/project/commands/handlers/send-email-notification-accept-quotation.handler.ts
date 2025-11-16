import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendEmailNotificationAcceptQuotationCommand } from '@Application/project/commands/impl/send-email-notification-accept-quotation.command';
import { Logger } from '@nestjs/common';
import { EmailService } from '@Application/common/interfaces/email.service';

@CommandHandler(SendEmailNotificationAcceptQuotationCommand)
export class SendEmailNotificationAcceptQuotationHandler
  implements ICommandHandler<SendEmailNotificationAcceptQuotationCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly emailService: EmailService,
  ) { }

  async execute(command: SendEmailNotificationAcceptQuotationCommand) {
    try {
      const { userId, projectId, projectName, uniqueProjectName } =
        command.sendEmailNotificationAcceptQuotationCommandParameter;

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
          projectPurpose: true,
          projectType: true,
          invoice: {
            include: {
              paymentStage: {
                where: {
                  isActive: true,
                },
              },
            }
          },
          job: true,
          userOwner: true,
          userPro: true,
        }
      });

      //Email to Owner
      this.emailService.sendTemplateEmail({
        templateName: 'Arsipay_PKS_Received_HO',
        recipients: [{ email: projectEntity.userOwner.email, type: 'to' }],
        subject: `Surat Perjanjian Kerja proyek ${projectName} Disetujui - ARSIpro`,
        templateContent: [{
          "name": "professional_name",
          "content": projectEntity.userPro.name,
        }, {
          "name": "project",
          "content": {
            "title": projectName,
            "owner_name": projectEntity.userOwner.name,
            "address": projectEntity.location,
            "amount": formatter.format(+projectEntity.totalAmountAfterTax),
            "need": projectEntity.projectPurpose.name,
            "type": projectEntity.projectType.name,
            "ppn": projectEntity.ppnPercentage,
            "pph": projectEntity.pphPercentage,
          },
        }, {
          "name": "retensi",
          "content": {
            "percentage": projectEntity.retentionPercentage,
            "duration": projectEntity.retentionDurationInMonths,
            "amount": 0,
          }
        }, {
          "name": "termin",
          "content": projectEntity.invoice.map(data => ({
            "termNumber": data.termNumber,
            //"dateTo": ,
            //"dateFrom": ,
            "subtotal": formatter.format(+data.amount.add(data.ppnAmount)), //Exclude PPH
          }))
        }, {
          "name": "jobs",
          "content": projectEntity.job.map(data => ({
            "jobName": data.jobName,
            "amount": formatter.format(+data.amount),
            "notes": data.jobDescription,
          }))
        }],
      });

      //Email to Pro
      this.emailService.sendTemplateEmail({
        templateName: 'Arsipay_PKS_Received_PRO',
        recipients: [{ email: projectEntity.userPro.email, type: 'to' }],
        subject: `Surat Perjanjian Kerja proyek ${projectName} Disetujui - ARSIpro`,
        templateContent: [{
          "name": "professional_name",
          "content": projectEntity.userPro.name,
        }, {
          "name": "project",
          "content": {
            "title": projectName,
            "owner_name": projectEntity.userOwner.name,
            "address": projectEntity.location,
            "amount": formatter.format(+projectEntity.totalAmountAfterTax),
            "need": projectEntity.projectPurpose.name,
            "type": projectEntity.projectType.name,
            "ppn": projectEntity.ppnPercentage,
            "pph": projectEntity.pphPercentage,
          },
        }, {
          "name": "retensi",
          "content": {
            "percentage": projectEntity.retentionPercentage,
            "duration": projectEntity.retentionDurationInMonths,
            "amount": 0,
          }
        }, {
          "name": "termin",
          "content": projectEntity.invoice.map(data => ({
            "termNumber": data.termNumber,
            //"dateTo": ,
            //"dateFrom": ,
            "subtotal": formatter.format(+data.amount.add(data.ppnAmount)), //Exclude PPH
          }))
        }, {
          "name": "jobs",
          "content": projectEntity.job.map(data => ({
            "jobName": data.jobName,
            "amount": formatter.format(+data.amount),
            "notes": data.jobDescription,
          }))
        }],
      });

      //Email to Arsitag Team
      this.emailService.sendTemplateEmail({
        templateName: 'Arsipay_PKS_Received_PRO',
        recipients: [
          { email: 'sgomedi@arsitag.com', type: 'to' },
          { email: 'finance@arsitag.com', type: 'to' },
          { email: 'onadian@arsitag.com', type: 'to' },
          { email: 'vgomedi@arsitag.com', type: 'to' },
          { email: 'accounting@arsitag.com', type: 'to' },
          { email: 'customerservice@arsitag.com', type: 'to' }
        ],
        subject: `Surat Perjanjian Kerja proyek ${uniqueProjectName} Disetujui - ARSIpro`,
        templateContent: [{
          "name": "professional_name",
          "content": projectEntity.userPro.name,
        }, {
          "name": "project",
          "content": {
            "title": uniqueProjectName,
            "owner_name": projectEntity.userOwner.name,
            "address": projectEntity.location,
            "amount": formatter.format(+projectEntity.totalAmountAfterTax),
            "need": projectEntity.projectPurpose.name,
            "type": projectEntity.projectType.name,
            "ppn": projectEntity.ppnPercentage,
            "pph": projectEntity.pphPercentage,
          },
        }, {
          "name": "retensi",
          "content": {
            "percentage": projectEntity.retentionPercentage,
            "duration": projectEntity.retentionDurationInMonths,
            "amount": 0,
          }
        }, {
          "name": "termin",
          "content": projectEntity.invoice.map(data => ({
            "termNumber": data.termNumber,
            //"dateTo": ,
            //"dateFrom": ,
            "subtotal": formatter.format(+data.amount.add(data.ppnAmount)), //Exclude PPH
          }))
        }, {
          "name": "jobs",
          "content": projectEntity.job.map(data => ({
            "jobName": data.jobName,
            "amount": formatter.format(+data.amount),
            "notes": data.jobDescription,
          }))
        }],
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

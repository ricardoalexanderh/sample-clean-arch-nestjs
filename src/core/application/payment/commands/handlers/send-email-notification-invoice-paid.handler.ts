import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendEmailNotificationInvoicePaidCommand } from '../impl/send-email-notification-invoice-paid.command';
import { Logger } from '@nestjs/common';
import { EmailService } from '@Application/common/interfaces/email.service';
import * as moment from 'moment';

@CommandHandler(SendEmailNotificationInvoicePaidCommand)
export class SendEmailNotificationInvoicePaidHandler
  implements ICommandHandler<SendEmailNotificationInvoicePaidCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly emailService: EmailService,
  ) { }

  async execute(command: SendEmailNotificationInvoicePaidCommand) {
    try {
      const {
        proUserId,
        ownerUserId,
        invoiceId,
        invoiceNumber,
        paymentStageNumber,
        projectId,
        projectName,
        uniqueProjectName,
        paymentAmount,
        paymentDate,
      } = command.sendEmailNotificationInvoicePaidCommandParameter;

      const formatter = new Intl.NumberFormat('id-ID', {
        style: 'decimal',
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      });

      const invoiceEntity =
        await this.prismaRepository.invoiceEntity.findUniqueOrThrow({
          where: {
            id: invoiceId,
          },
          include: {
            paymentStage: {
              where: {
                isActive: true,
              },
            },
          },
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

      if (invoiceEntity.paymentStage.length > 1) {
        //Split Invoice Paid
        const remainingAmount = invoiceEntity.paymentStage.reduce((sum, item) => {
          // Only add the value if the condition is met
          if (!item.paymentAmount) {
            return sum + (+item.amount.add(item.ppnAmount));
          }
          return sum;
        }, 0); // Initialize with 0

        //Split Payment - Email to Owner
        this.emailService.sendTemplateEmail({
          templateName: 'Arsipay_Split_Payment_Received_HO',
          recipients: [{ email: projectEntity.userOwner.email, type: 'to' }],
          subject: `Pembayaran bertahap untuk Invoice ${invoiceNumber} tahap ${paymentStageNumber} sudah diterima - ARSIpro`,
          templateContent: [{
            "name": "project",
            "content": {
              "title": projectName,
              "owner_name": projectEntity.userOwner.name
            }
          }, {
            "name": "invoice",
            "content": {
              "no": invoiceNumber
            }
          }, {
            "name": "payment_from_owner",
            "content": {
              "amount": formatter.format(paymentAmount),
              "date": moment(paymentDate).format('DD MMM YYYY'),
              "remaining_amount": formatter.format(remainingAmount),
            },
          }],
        });

        //Split Payment - Email to Arsitag Team
        this.emailService.sendTemplateEmail({
          templateName: 'Arsipay_Split_Payment_Received_HO',
          recipients: [
            { email: 'sgomedi@arsitag.com', type: 'to' },
            { email: 'finance@arsitag.com', type: 'to' },
            { email: 'onadian@arsitag.com', type: 'to' },
            { email: 'vgomedi@arsitag.com', type: 'to' },
            { email: 'accounting@arsitag.com', type: 'to' }
            //{ email: 'customerservice@arsitag.com', type: 'to' },
            //{ email: 'releaser@arsitag.com', type: 'to' }
          ],
          subject: `Pembayaran bertahap untuk Invoice ${invoiceNumber} tahap ${paymentStageNumber} sudah diterima - ARSIpro`,
          templateContent: [{
            "name": "project",
            "content": {
              "title": uniqueProjectName,
              "owner_name": projectEntity.userOwner.name
            }
          }, {
            "name": "invoice",
            "content": {
              "no": invoiceNumber
            }
          }, {
            "name": "payment_from_owner",
            "content": {
              "amount": formatter.format(paymentAmount),
              "date": moment(paymentDate).format('DD MMM YYYY'),
              "remaining_amount": formatter.format(remainingAmount),
            },
          }],
        });

        //Split Payment PRO - Email to Pro
        this.emailService.sendTemplateEmail({
          templateName: 'Arsipay_Split_Payment_Received_PRO',
          recipients: [{ email: projectEntity.userPro.email, type: 'to' }],
          subject: `Pembayaran bertahap untuk Invoice ${invoiceNumber} tahap ${paymentStageNumber} sudah diterima - ARSIpro`,
          templateContent: [{
            "name": "professional_name",
            "content": projectEntity.userPro.name,
          }, {
            "name": "project",
            "content": {
              "title": projectName
            }
          }, {
            "name": "invoice",
            "content": {
              "no": invoiceNumber
            }
          }, {
            "name": "payment_from_owner",
            "content": {
              "amount": formatter.format(paymentAmount),
              "date": moment(paymentDate).format('DD MMM YYYY'),
              "remaining_amount": formatter.format(remainingAmount),
            },
          }],
        });

        //Split Payment PRO - Email to Arsitag Team
        this.emailService.sendTemplateEmail({
          templateName: 'Arsipay_Split_Payment_Received_PRO',
          recipients: [
            { email: 'sgomedi@arsitag.com', type: 'to' },
            { email: 'finance@arsitag.com', type: 'to' },
            { email: 'onadian@arsitag.com', type: 'to' },
            { email: 'vgomedi@arsitag.com', type: 'to' },
            { email: 'accounting@arsitag.com', type: 'to' }
            //{ email: 'customerservice@arsitag.com', type: 'to' },
            //{ email: 'releaser@arsitag.com', type: 'to' }
          ],
          subject: `Pembayaran bertahap untuk Invoice ${invoiceNumber} tahap ${paymentStageNumber} sudah diterima - ARSIpro`,
          templateContent: [{
            "name": "professional_name",
            "content": projectEntity.userPro.name,
          }, {
            "name": "project",
            "content": {
              "title": uniqueProjectName
            }
          }, {
            "name": "invoice",
            "content": {
              "no": invoiceNumber
            }
          }, {
            "name": "payment_from_owner",
            "content": {
              "amount": formatter.format(paymentAmount),
              "date": moment(paymentDate).format('DD MMM YYYY'),
              "remaining_amount": formatter.format(remainingAmount),
            },
          }],
        });
      } else {
        //Single Invoice Paid - Email to Owner
        this.emailService.sendTemplateEmail({
          templateName: 'Arsipay_Payment_Received_HO',
          recipients: [{ email: projectEntity.userOwner.email, type: 'to' }],
          subject: `Pembayaran untuk Invoice ${invoiceNumber} sudah diterima - ARSIpro`,
          templateContent: [{
            "name": "project",
            "content": {
              "title": projectName,
              "owner_name": projectEntity.userOwner.name
            }
          }, {
            "name": "invoice",
            "content": {
              "no": invoiceNumber
            }
          }, {
            "name": "payment_from_owner",
            "content": {
              "amount": formatter.format(paymentAmount),
              "date": moment(paymentDate).format('DD MMM YYYY'),
            },
          }],
        });

        //Single Invoice Paid - Email to Arsitag Team
        this.emailService.sendTemplateEmail({
          templateName: 'Arsipay_Payment_Received_HO',
          recipients: [
            { email: 'sgomedi@arsitag.com', type: 'to' },
            { email: 'finance@arsitag.com', type: 'to' },
            { email: 'onadian@arsitag.com', type: 'to' },
            { email: 'vgomedi@arsitag.com', type: 'to' },
            { email: 'accounting@arsitag.com', type: 'to' }
            //{ email: 'customerservice@arsitag.com', type: 'to' },
            //{ email: 'releaser@arsitag.com', type: 'to' }
          ],
          subject: `Pembayaran untuk Invoice ${invoiceNumber} sudah diterima - ARSIpro`,
          templateContent: [{
            "name": "project",
            "content": {
              "title": uniqueProjectName,
              "owner_name": projectEntity.userOwner.name
            }
          }, {
            "name": "invoice",
            "content": {
              "no": invoiceNumber
            }
          }, {
            "name": "payment_from_owner",
            "content": {
              "amount": formatter.format(paymentAmount),
              "date": moment(paymentDate).format('DD MMM YYYY'),
            },
          }],
        });
      }
    } catch (error) {
      Logger.log(error);
    }
  }
}

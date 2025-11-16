import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendEmailNotificationWithdrawDepositCommand } from '../impl/send-email-notification-withdraw-deposit.command';
import { Logger } from '@nestjs/common';
import { EmailService } from '@Application/common/interfaces/email.service';
import * as moment from 'moment';

@CommandHandler(SendEmailNotificationWithdrawDepositCommand)
export class SendEmailNotificationWithdrawDepositHandler
  implements ICommandHandler<SendEmailNotificationWithdrawDepositCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly emailService: EmailService,
  ) { }

  async execute(command: SendEmailNotificationWithdrawDepositCommand) {
    try {
      const { userId, projectId, uniqueProjectName, paymentRequestId, requestAmount, retentionAmount, feeAmount, pphAmount, ppnAmount, finalAmount, bankAccountId, createdAt } =
        command.sendEmailNotificationWithdrawDepositCommandParameter;

      const formatter = new Intl.NumberFormat('en-US', {
        style: 'decimal',
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      });

      const projectEntity = await this.prismaRepository.projectEntity.findUnique({
        where: {
          id: projectId,
        },
      });

      const userEntity = await this.prismaRepository.userEntity.findUnique({
        where: {
          id: userId,
        },
      });

      const bankAccountEntity = await this.prismaRepository.bankAccountEntity.findUnique({
        where: {
          bankAccountId: bankAccountId,
        },
        include: {
          bank: true,
        }
      });

      this.emailService.sendTemplateEmail({
        templateName: 'Arsipay_Payment_Request',
        recipients: [{
          email: 'sgomedi@arsitag.com', type: 'to'
        }, {
          email: 'onadian@arsitag.com', type: 'to'
        }, {
          email: 'finance@arsitag.com', type: 'to'
        }, {
          email: 'accounting@arsitag.com', type: 'to'
        }, {
          email: 'releaser@arsitag.com', type: 'to'
        }, {
          email: 'dev@arsitag.com', type: 'to'
        }, { 
          email: 'customerservice@arsitag.com', type: 'to' 
        }],
        subject: `Permintaan Pembayaran untuk Proyek ${uniqueProjectName} - ARSIpro`,
        templateContent: [{
          "name": "content",
          "content": {
            "project_id": projectId,
            "project_title": uniqueProjectName,
            "project_address": projectEntity.location,
            "created_at": moment(createdAt).add(7, 'hours').format('YYYY-MM-DD HH:mm:ss') + ' WIB',
            "request_id": paymentRequestId,
            "requested_amount": formatter.format(requestAmount),
            "retention_amount": formatter.format(retentionAmount),
            "fee_amount": formatter.format(feeAmount),
            "transfer_amount": formatter.format(finalAmount),
            "sender_name": 'Arsitag',
            "sender_email": 'support@arsitag.com',
            "sender_phone": '+62 812 9001 9010 ',
            "recipient_name": userEntity.name,
            "recipient_email": userEntity.email,
            "recipient_phone": userEntity.mobilePhone,
            "recipient_bank_name": bankAccountEntity.bank.name,
            "recipient_bank_account_number": bankAccountEntity.accountNumber,
            "recipient_bank_account_name": bankAccountEntity.accountName,
          }
        }, {
          "name": "taxes",
          "content": [{
            "name": 'ppn',
            "percentage": projectEntity.ppnPercentage,
            "amount": formatter.format(ppnAmount)
          }, {
            "name": 'pph',
            "percentage": projectEntity.pphPercentage,
            "amount": formatter.format(pphAmount)
          }]
        }],
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

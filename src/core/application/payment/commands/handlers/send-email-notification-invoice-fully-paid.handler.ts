import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendEmailNotificationInvoiceFullyPaidCommand } from '../impl/send-email-notification-invoice-fully-paid.command';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';
import { EmailService } from '@Application/common/interfaces/email.service';

@CommandHandler(SendEmailNotificationInvoiceFullyPaidCommand)
export class SendEmailNotificationInvoiceFullyPaidHandler
  implements ICommandHandler<SendEmailNotificationInvoiceFullyPaidCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly emailService: EmailService,
  ) { }

  async execute(command: SendEmailNotificationInvoiceFullyPaidCommand) {
    try {
      const { userId, projectId, projectName, termNumber, invoiceNumber } =
        command.sendEmailNotificationInvoiceFullyPaidCommandParameter;
      //Do not send the notification for the 1st term
      if (termNumber === 1) return;
      const projectEntity =
        await this.prismaRepository.projectEntity.findUniqueOrThrow({
          where: {
            id: projectId,
          },
          include: {
            userPro: true,
            invoice: true,
            userOwner: true,
          },
        });

      if (termNumber === projectEntity.invoice.length) return;

      this.emailService.sendTemplateEmail({
        templateName: 'Invoice Review',
        recipients: [{ email: projectEntity.userOwner.email, type: 'to' }],
        subject: `Pembayaran untuk Invoice ${invoiceNumber} sudah diterima - ARSIpro`,
        templateContent: [{
          "name": "invoice",
          "content": {
            "owner_name": projectEntity.userOwner.name,
            "termin_no": termNumber,
            "professional_name": projectEntity.userPro.name,
            "last_termin_no": termNumber,
          }
        }],
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

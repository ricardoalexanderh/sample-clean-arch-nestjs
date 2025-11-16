import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { Logger } from '@nestjs/common';
import { SendEmailNotificationSendQuotationCommand } from '../impl/send-email-notification-send-quotation.command';
import { EmailService } from '@Application/common/interfaces/email.service';

@CommandHandler(SendEmailNotificationSendQuotationCommand)
export class SendEmailNotificationSendQuotationHandler
  implements ICommandHandler<SendEmailNotificationSendQuotationCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly emailService: EmailService,
  ) { }

  async execute(command: SendEmailNotificationSendQuotationCommand) {
    try {
      const { userId, projectId, projectName } =
        command.sendEmailNotificationSendQuotationCommandParameter;

      const projectEntity = await this.prismaRepository.projectEntity.findUnique({
        where: {
          id: projectId,
        },
        include: {
          userOwner: true,
          userPro: true,
        }
      });

      this.emailService.sendTemplateEmail({
        templateName: 'Arsipay_Penawaran_To_HomeOwner',
        recipients: [
          { email: projectEntity.userOwner.email, type: 'to' },
          { email: 'sgomedi@arsitag.com', type: 'cc' },
          { email: 'finance@arsitag.com', type: 'cc' },
          { email: 'onadian@arsitag.com', type: 'cc' },
          { email: 'vgomedi@arsitag.com', type: 'cc' },
          { email: 'accounting@arsitag.com', type: 'cc' }
        ],
        subject: `Penawaran dari ${projectEntity.userPro.name} untuk Proyek ${projectName} - ARSIpro`,
        templateContent: [{
          "name": "professional_name",
          "content": projectEntity.userPro.name,
        }, {
          "name": "project",
          "content": {
            "title": projectName,
            "owner_name": projectEntity.userOwner.name,
            "owner_email": projectEntity.userOwner.email
          },
        }],
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

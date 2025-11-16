import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { Logger } from '@nestjs/common';
import { SendEmailNotificationProjectRetentionCompletedCommand } from '../impl/send-email-notification-project-retention-completed.command';
import { EmailService } from '@Application/common/interfaces/email.service';
import * as moment from 'moment';

@CommandHandler(SendEmailNotificationProjectRetentionCompletedCommand)
export class SendEmailNotificationProjectRetentionCompletedHandler
  implements ICommandHandler<SendEmailNotificationProjectRetentionCompletedCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly emailService: EmailService,
  ) { }

  async execute(command: SendEmailNotificationProjectRetentionCompletedCommand) {
    try {
      const { userId, projectId, projectName } =
        command.sendEmailNotificationProjectRetentionCompletedCommandParameter;

      const projectEntity = await this.prismaRepository.projectEntity.findUnique({
        where: {
          id: projectId,
        },
        include: {
          userOwner: true,
          userPro: true,
        }
      });

      //Owner
      this.emailService.sendTemplateEmail({
        templateName: 'Arsipay_Retention_HO',
        recipients: [
          { email: projectEntity.userOwner.email, type: 'to' },
          { email: 'sgomedi@arsitag.com', type: 'cc' },
          { email: 'onadian@arsitag.com', type: 'cc' },
          { email: 'dev@arsitag.com', type: 'cc' }
        ],
        subject: `Penyelesaian masa pemeliharaan proyek ${projectName} telah disetujui - ARSIpro`,
        templateContent: [{
          "name": "professional_name",
          "content": projectEntity.userPro.name,
        }, {
          "name": "retensi_date",
          "content": moment(projectEntity.retentionStartDate).format('DD MMM YYYY'),
        }, {
          "name": "home_owner",
          "content": projectEntity.userOwner.name,
        }, {
          "name": "project",
          "content": {
            "title": projectName,
            "id": projectId
          },
        }],
      });

      //Pro
      this.emailService.sendTemplateEmail({
        templateName: 'Arsipay_Retention_PRO',
        recipients: [{ email: projectEntity.userOwner.email, type: 'to' }],
        subject: `Penyelesaian masa pemeliharaan proyek ${projectName} telah disetujui - ARSIpro`,
        templateContent: [{
          "name": "professional_name",
          "content": projectEntity.userPro.name,
        }, {
          "name": "retensi_date",
          "content": moment(projectEntity.retentionStartDate).format('DD MMM YYYY'),
        }, {
          "name": "home_owner",
          "content": projectEntity.userOwner.name,
        }, {
          "name": "project",
          "content": {
            "title": projectName,
            "owner_name": projectEntity.userOwner.name,
            "id": projectId
          },
        }],
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

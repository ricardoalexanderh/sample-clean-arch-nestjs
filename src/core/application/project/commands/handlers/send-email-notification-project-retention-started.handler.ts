import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendEmailNotificationProjectRetentionStartedCommand } from '@Application/project/commands/impl/send-email-notification-project-retention-started.command';
import { Logger } from '@nestjs/common';
import { EmailService } from '@Application/common/interfaces/email.service';

@CommandHandler(SendEmailNotificationProjectRetentionStartedCommand)
export class SendEmailNotificationProjectRetentionStartedHandler
  implements ICommandHandler<SendEmailNotificationProjectRetentionStartedCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly emailService: EmailService,
  ) { }

  async execute(command: SendEmailNotificationProjectRetentionStartedCommand) {
    try {
      const {
        ownerUserId,
        proUserId,
        projectId,
        projectName,
        retentionDuration,
      } = command.sendEmailNotificationProjectRetentionStartedCommandParameter;

      const projectEntity = await this.prismaRepository.projectEntity.findUnique({
        where: {
          id: projectId,
        },
        include: {
          userOwner: true,
          userPro: true,
        }
      });

      //Owner & Pro
      this.emailService.sendTemplateEmail({
        templateName: 'Project Into Retention',
        recipients: [
          { email: projectEntity.userOwner.email, type: 'to' },
          { email: projectEntity.userPro.email, type: 'to' },
          { email: 'sgomedi@arsitag.com', type: 'cc' },
          { email: 'onadian@arsitag.com', type: 'cc' },
          //{ email: 'customerservice@arsitag.com', type: 'cc' },
          { email: 'finance@arsitag.com', type: 'cc' },
          //{ email: 'releaser@arsitag.com', type: 'cc' },
          { email: 'accounting@arsitag.com', type: 'cc' }
        ],
        subject: `Proyek ${projectName} telah masuk dalam masa retensi - ARSIpro`,
        templateContent: [{
          "name": "project",
          "content": {
            "name": projectName,
            "recipient_name": projectEntity.userOwner.name,
            "retention": retentionDuration,
          },
        }],
      });      
    } catch (error) {
      Logger.log(error);
    }
  }
}

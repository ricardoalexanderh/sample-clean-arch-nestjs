import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendEmailNotificationProjectCompletedCommand } from '@Application/project/commands/impl/send-email-notification-project-completed.command';
import { Logger } from '@nestjs/common';
import { EmailService } from '@Application/common/interfaces/email.service';

@CommandHandler(SendEmailNotificationProjectCompletedCommand)
export class SendEmailNotificationProjectCompletedHandler
  implements ICommandHandler<SendEmailNotificationProjectCompletedCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly emailService: EmailService,
  ) { }

  async execute(command: SendEmailNotificationProjectCompletedCommand) {
    try {
      const { ownerUserId, proUserId, projectId, projectName, uniqueProjectName } =
        command.sendEmailNotificationProjectCompletedCommandParameter;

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
        templateName: 'Project Review',
        recipients: [
          { email: projectEntity.userOwner.email, type: 'to' },
          { email: 'sgomedi@arsitag.com', type: 'cc' },
          { email: 'onadian@arsitag.com', type: 'cc' }
        ],
        subject: `Review akhir untuk kinerja ${projectEntity.userPro.name} - ARSIpro`,
        templateContent: [{
          "name": "project",
          "content": {
            "name": projectName,
            "recipient_name": projectEntity.userOwner.name,
          },
        }],
      });

      //Pro
      this.emailService.sendTemplateEmail({
        templateName: 'Project Finished',
        recipients: [
          { email: projectEntity.userPro.email, type: 'to' },
        ],
        subject: `Proyek ${projectName} telah selesai - ARSIpro`,
        templateContent: [{
          "name": "project",
          "content": {
            "name": projectName,
            "recipient_name": projectEntity.userPro.name,
          },
        }],
      });

      //Arsitag Team
      this.emailService.sendTemplateEmail({
        templateName: 'Project Finished',
        recipients: [          
          { email: 'sgomedi@arsitag.com', type: 'to' },
          { email: 'onadian@arsitag.com', type: 'to' },
          { email: 'finance@arsitag.com', type: 'to' },
          //{ email: 'releaser@arsitag.com', type: 'to' },
          { email: 'accounting@arsitag.com', type: 'to' }
        ],
        subject: `Proyek ${uniqueProjectName} telah selesai - ARSIpro`,
        templateContent: [{
          "name": "project",
          "content": {
            "name": uniqueProjectName,
            "recipient_name": projectEntity.userPro.name,
          },
        }],
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

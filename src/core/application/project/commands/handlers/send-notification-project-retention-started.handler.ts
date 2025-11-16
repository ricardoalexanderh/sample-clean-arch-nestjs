import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationProjectRetentionStartedCommand } from '@Application/project/commands/impl/send-notification-project-retention-started.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';
import * as moment from 'moment';

@CommandHandler(SendNotificationProjectRetentionStartedCommand)
export class SendNotificationProjectRetentionStartedHandler
  implements ICommandHandler<SendNotificationProjectRetentionStartedCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationProjectRetentionStartedCommand) {
    try {
      const {
        ownerUserId,
        proUserId,
        projectId,
        projectName,
        retentionEndDate,
      } = command.sendNotificationProjectRetentionStartedCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Masa pemeliharaan proyek ${projectName} dimulai hingga tanggal ${moment(
        retentionEndDate,
      ).format('DD MMM YYYY')}.`;
      const title = 'Mulai Masa Retensi';
      await this.pushNotificationService.sendNotification(
        ownerUserId,
        bodyMessage,
        title,
        {
          clickAction: ClickAction.HOME,
        },
      );
      await this.pushNotificationService.sendNotification(
        proUserId,
        bodyMessage,
        title,
        {
          clickAction: ClickAction.HOME,
        },
      );
      await this.prismaRepository.notificationEntity.create({
        data: {
          title,
          description: bodyMessage,
          forUserId: ownerUserId,
          projectId: projectId,
        },
      });
      await this.prismaRepository.notificationEntity.create({
        data: {
          title,
          description: bodyMessage,
          forUserId: proUserId,
          projectId: projectId,
        },
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

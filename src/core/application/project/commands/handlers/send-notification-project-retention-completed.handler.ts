import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';
import { SendNotificationProjectRetentionCompletedCommand } from '../impl/send-notification-project-retention-completed.command';

@CommandHandler(SendNotificationProjectRetentionCompletedCommand)
export class SendNotificationProjectRetentionCompletedHandler
  implements ICommandHandler<SendNotificationProjectRetentionCompletedCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationProjectRetentionCompletedCommand) {
    try {
      const { userId, projectId, projectName } =
        command.sendNotificationProjectRetentionCompletedCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Pencairan dana pemeliharaan untuk proyek ${projectName} telah disetujui. Dana dapat diambil melalui fitur "minta pembayaran".`;
      const title = 'Masa Retensi Disetujui';
      await this.pushNotificationService.sendNotification(
        userId,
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
          forUserId: userId,
          projectId: projectId,
        },
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

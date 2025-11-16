import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationRejectAdditionalJobCommand } from '@Application/project/commands/impl/send-notification-reject-additional-job.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationRejectAdditionalJobCommand)
export class SendNotificationRejectAdditionalJobHandler
  implements ICommandHandler<SendNotificationRejectAdditionalJobCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationRejectAdditionalJobCommand) {
    try {
      const { userId, projectId, projectName } =
        command.sendNotificationRejectAdditionalJobCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Penawaran penambahan pekerjaan untuk proyek ${projectName} telah ditolak.`;
      const title = 'Penambahan Kerja Ditolak';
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

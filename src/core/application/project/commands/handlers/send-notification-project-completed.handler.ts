import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationProjectCompletedCommand } from '@Application/project/commands/impl/send-notification-project-completed.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationProjectCompletedCommand)
export class SendNotificationProjectCompletedHandler
  implements ICommandHandler<SendNotificationProjectCompletedCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationProjectCompletedCommand) {
    try {
      const { ownerUserId, proUserId, projectId, projectName } =
        command.sendNotificationProjectCompletedCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Proyek ${projectName} telah selesai.`;
      const title = 'Proyek Selesai';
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

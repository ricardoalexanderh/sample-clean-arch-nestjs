import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationInviteMemberCommand } from '../impl/send-notification-invite-member.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationInviteMemberCommand)
export class SendNotificationInviteMemberHandler
  implements ICommandHandler<SendNotificationInviteMemberCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationInviteMemberCommand) {
    try {
      const { userId, projectId, projectName } =
        command.sendNotificationInviteMemberCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Anda mendapatkan undangan untuk bergabung pada proyek ${projectName} di Arsitag.com.`;
      const title = 'Undangan Ikut Proyek';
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

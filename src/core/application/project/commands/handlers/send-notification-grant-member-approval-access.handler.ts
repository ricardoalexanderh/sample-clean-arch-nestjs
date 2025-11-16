import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationGrantMemberApprovalAccessCommand } from '../impl/send-notification-grant-member-approval-access.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';
import { ProfileType } from '@Domain/common/enums/profile-type.enum';

@CommandHandler(SendNotificationGrantMemberApprovalAccessCommand)
export class SendNotificationGrantMemberApprovalAccessHandler
  implements ICommandHandler<SendNotificationGrantMemberApprovalAccessCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationGrantMemberApprovalAccessCommand) {
    try {
      const { userId, projectId, projectName, ownerName, proName } =
        command.sendNotificationGrantMemberApprovalAccessCommandParameter;
      const userEntity =
        await this.prismaRepository.userEntity.findFirstOrThrow({
          where: {
            id: userId,
            isActive: true,
          },
        });
      if (userEntity.profileType === ProfileType.Professional) {
        //TODO: Use i18n
        const bodyMessage = `Anda sekarang dapat meminta approval progress kepada ${ownerName} pada proyek ${projectName}`;
        const title = 'Otoritas Approval';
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
      } else {
        //TODO: Use i18n
        const bodyMessage = `Anda sekarang dapat memberikan approval progress kepada ${proName} pada proyek ${projectName}`;
        const title = 'Otoritas Approval';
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
      }
    } catch (error) {
      Logger.log(error);
    }
  }
}

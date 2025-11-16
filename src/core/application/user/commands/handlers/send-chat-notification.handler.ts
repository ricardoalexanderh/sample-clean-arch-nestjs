import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendChatNotificationCommand } from '../impl/send-chat-notification.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';

@CommandHandler(SendChatNotificationCommand)
export class SendChatNotificationHandler
  implements ICommandHandler<SendChatNotificationCommand>
{
  constructor(
    private readonly pushNotificationService: PushNotificationService,
    private readonly prismaRepository: PrismaRepository,
  ) {}

  async execute(command: SendChatNotificationCommand) {
    const { userId, projectId, jobId, body } =
      command.sendChatNotificationCommandParameter;

    const job = await this.prismaRepository.jobEntity.findUniqueOrThrow({
      where: { id: jobId },
    });

    await this.pushNotificationService.sendNotification(
      userId,
      body,
      'Pesan Baru',
      {
        clickAction: ClickAction.CHAT,
        projectId: projectId.toString(),
        jobId: jobId.toString(),
        chatRoomId: job.chatRoomId.toString(),
      },
    );
  }
}

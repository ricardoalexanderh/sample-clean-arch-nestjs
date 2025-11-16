import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationAcceptAdditionalJobCommand } from '@Application/project/commands/impl/send-notification-accept-additional-job.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationAcceptAdditionalJobCommand)
export class SendNotificationAcceptAdditionalJobHandler
  implements ICommandHandler<SendNotificationAcceptAdditionalJobCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationAcceptAdditionalJobCommand) {
    try {
      const { userId, projectId, projectName } =
        command.sendNotificationAcceptAdditionalJobCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Penawaran penambahan pekerjaan untuk proyek ${projectName} diterima. Mohon untuk melakukan pembayaran.`;
      const title = 'Penambahan Kerja Berhasil';
      await this.pushNotificationService.sendNotification(
        userId,
        bodyMessage,
        title,
        {
          clickAction: ClickAction.INVOICE_LIST,
          projectId: projectId.toString(),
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

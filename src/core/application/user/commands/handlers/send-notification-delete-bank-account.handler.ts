import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationDeleteBankAccountCommand } from '../impl/send-notification-delete-bank-account.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationDeleteBankAccountCommand)
export class SendNotificationDeleteBankAccountHandler
  implements ICommandHandler<SendNotificationDeleteBankAccountCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationDeleteBankAccountCommand) {
    try {
      const { userId, bankName } =
        command.sendNotificationDeleteBankAccountCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Anda telah berhasil menghapus data rekening bank ${bankName}`;
      const title = 'Update Rekening Bank';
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
        },
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

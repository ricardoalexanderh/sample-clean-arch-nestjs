import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationUpdateBankAccountCommand } from '../impl/send-notification-update-bank-account.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationUpdateBankAccountCommand)
export class SendNotificationUpdateBankAccountHandler
  implements ICommandHandler<SendNotificationUpdateBankAccountCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationUpdateBankAccountCommand) {
    try {
      const { userId, bankName } =
        command.sendNotificationUpdateBankAccountCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Pembaharuan data rekening bank ${bankName} anda telah berhasil`;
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

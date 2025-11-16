import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationAddBankAccountCommand } from '../impl/send-notification-add-bank-account.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationAddBankAccountCommand)
export class SendNotificationAddBankAccountHandler
  implements ICommandHandler<SendNotificationAddBankAccountCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationAddBankAccountCommand) {
    try {
      const { userId, bankName } =
        command.sendNotificationAddBankAccountCommandParameter;
      const bankAccountCount =
        await this.prismaRepository.bankAccountEntity.count({
          where: {
            userId,
            isActive: true,
          },
        });
      if (bankAccountCount > 1) {
        //TODO: Use i18n
        const bodyMessage = `Penambahan data rekening bank ${bankName} telah berhasil`;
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
      }
    } catch (error) {
      Logger.log(error);
    }
  }
}

import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { SendNotificationWithdrawDepositCommand } from '../impl/send-notification-withdraw-deposit.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { ClickAction } from '@Application/common/enums/click-action.enum';
import { Logger } from '@nestjs/common';

@CommandHandler(SendNotificationWithdrawDepositCommand)
export class SendNotificationWithdrawDepositHandler
  implements ICommandHandler<SendNotificationWithdrawDepositCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: SendNotificationWithdrawDepositCommand) {
    try {
      const { userId, projectId, projectName, amount } =
        command.sendNotificationWithdrawDepositCommandParameter;

      const formatter = new Intl.NumberFormat('id-ID', {
        style: 'decimal',
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      });

      //TODO: Use i18n
      const bodyMessage = `Pencairan dana sebesar ${formatter.format(amount)} untuk proyek ${projectName} akan segera diproses`;
      const title = 'Pencairan Dana Diproses';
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
          projectId,
        },
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryUpdateBankAccountCommand } from '../impl/log-history-update-bank-account.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryUpdateBankAccountCommand)
export class LogHistoryUpdateBankAccountHandler
  implements ICommandHandler<LogHistoryUpdateBankAccountCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: LogHistoryUpdateBankAccountCommand) {
    try {
      const { projectId, bankName } =
        command.logHistoryUpdateBankAccountCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Data bank ${bankName} Anda berhasil diperbaharui`;
      const title = 'Update Rekening Bank';

      await this.prismaRepository.projectHistoryEntity.create({
        data: {
          title,
          description: bodyMessage,
          projectId,
        },
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

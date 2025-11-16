import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryDeleteBankAccountCommand } from '../impl/log-history-delete-bank-account.command';
import { PushNotificationService } from '@Application/common/interfaces/push-notification.service';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryDeleteBankAccountCommand)
export class LogHistoryDeleteBankAccountHandler
  implements ICommandHandler<LogHistoryDeleteBankAccountCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  async execute(command: LogHistoryDeleteBankAccountCommand) {
    try {
      const { projectId, bankName } =
        command.logHistoryDeleteBankAccountCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Data bank ${bankName} Anda berhasil dihapus`;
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

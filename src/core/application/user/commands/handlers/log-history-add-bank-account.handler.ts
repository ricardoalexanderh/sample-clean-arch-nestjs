import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryAddBankAccountCommand } from '../impl/log-history-add-bank-account.command';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryAddBankAccountCommand)
export class LogHistoryAddBankAccountHandler
  implements ICommandHandler<LogHistoryAddBankAccountCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  async execute(command: LogHistoryAddBankAccountCommand) {
    try {
      const { projectId, bankName } =
        command.logHistoryAddBankAccountCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Data bank ${bankName} Anda berhasil ditambah`;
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

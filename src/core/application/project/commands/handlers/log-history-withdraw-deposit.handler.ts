import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryWithdrawDepositCommand } from '../impl/log-history-withdraw-deposit.command';
import { Logger } from '@nestjs/common';
import { Audience } from '@Domain/common/enums/audience.enum';

@CommandHandler(LogHistoryWithdrawDepositCommand)
export class LogHistoryWithdrawDepositHandler
  implements ICommandHandler<LogHistoryWithdrawDepositCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  async execute(command: LogHistoryWithdrawDepositCommand) {
    try {
      const { projectId, amount } =
        command.logHistoryWithdrawDepositCommandParameter;

      const formatter = new Intl.NumberFormat('id-ID', {
        style: 'decimal',
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      });

      //TODO: Use i18n
      const bodyMessage = `Anda meminta pencairan uang sebesar ${formatter.format(amount)}`;
      const title = 'Pencairan Dana Diproses';
      await this.prismaRepository.projectHistoryEntity.create({
        data: {
          title,
          description: bodyMessage,
          projectId,
          audience: Audience.ProOnly,
        },
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

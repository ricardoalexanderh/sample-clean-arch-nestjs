import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryUpdateProgressCommand } from '../impl/log-history-update-progress.command';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryUpdateProgressCommand)
export class LogHistoryUpdateProgressHandler
  implements ICommandHandler<LogHistoryUpdateProgressCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  private formatPercentage(value: number): string {
    // Round to 2 decimal places using standard rounding
    const rounded = Math.round(value * 100) / 100;
    
    // Convert to string and remove trailing zeros
    return rounded.toFixed(2).replace(/\.?0+$/, '');
  }

  async execute(command: LogHistoryUpdateProgressCommand) {
    try {
      const { projectId, proName, progressPercentage, taskName } =
        command.logHistoryUpdateProgressCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `${proName} meminta persetujuan penyelesaian pekerjaan ${taskName} sebesar ${this.formatPercentage(progressPercentage)}%`;
      const title = 'Permintaan Approval Progress';
      await this.prismaRepository.projectHistoryEntity.create({
        data: {
          title,
          description: bodyMessage,
          projectId: projectId,
        },
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

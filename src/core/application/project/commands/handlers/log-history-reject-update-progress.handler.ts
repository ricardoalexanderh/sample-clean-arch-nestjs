import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryRejectUpdateProgressCommand } from '../impl/log-history-reject-update-progress.command';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryRejectUpdateProgressCommand)
export class LogHistoryRejectUpdateProgressHandler
  implements ICommandHandler<LogHistoryRejectUpdateProgressCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  private formatPercentage(value: number): string {
    // Round to 2 decimal places using standard rounding
    const rounded = Math.round(value * 100) / 100;
    
    // Convert to string and remove trailing zeros
    return rounded.toFixed(2).replace(/\.?0+$/, '');
  }

  async execute(command: LogHistoryRejectUpdateProgressCommand) {
    try {
      const { projectId, ownerName, progressPercentage, taskName } =
        command.logHistoryRejectUpdateProgressCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `${ownerName} menolak penyelesaian pekerjaan ${taskName} sebesar ${this.formatPercentage(progressPercentage)}%`;
      const title = 'Permintaan Approval Progress Ditolak';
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

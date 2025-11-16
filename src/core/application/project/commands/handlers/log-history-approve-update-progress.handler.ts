import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryApproveUpdateProgressCommand } from '../impl/log-history-approve-update-progress.command';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryApproveUpdateProgressCommand)
export class LogHistoryApproveUpdateProgressHandler
  implements ICommandHandler<LogHistoryApproveUpdateProgressCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  private formatPercentage(value: number): string {
    // Round to 2 decimal places using standard rounding
    const rounded = Math.round(value * 100) / 100;
    
    // Convert to string and remove trailing zeros
    return rounded.toFixed(2).replace(/\.?0+$/, '');
  }

  async execute(command: LogHistoryApproveUpdateProgressCommand) {
    try {
      const { projectId, ownerName, progressPercentage, taskName } =
        command.logHistoryApproveUpdateProgressCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `${ownerName} menyetujui penyelesaian pekerjaan ${taskName} sebesar ${this.formatPercentage(progressPercentage)}%`;
      const title = 'Permintaan Approval Progress Disetujui';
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

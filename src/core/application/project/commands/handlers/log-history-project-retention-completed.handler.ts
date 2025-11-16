import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryProjectRetentionCompletedCommand } from '../impl/log-history-project-retention-completed.command';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryProjectRetentionCompletedCommand)
export class LogHistoryProjectRetentionCompletedHandler
  implements ICommandHandler<LogHistoryProjectRetentionCompletedCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  async execute(command: LogHistoryProjectRetentionCompletedCommand) {
    try {
      const { projectId, projectName } =
        command.loghistoryProjectRetentionCompletedCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Pencairan dana pemeliharaan untuk ${projectName} telah disetujui.`;
      const title = 'Masa Retensi Disetujui';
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

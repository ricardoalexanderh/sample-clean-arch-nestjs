import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryProjectRetentionStartedCommand } from '../impl/log-history-project-retention-started.command';
import { Logger } from '@nestjs/common';
import * as moment from 'moment';

@CommandHandler(LogHistoryProjectRetentionStartedCommand)
export class LogHistoryProjectRetentionStartedHandler
  implements ICommandHandler<LogHistoryProjectRetentionStartedCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  async execute(command: LogHistoryProjectRetentionStartedCommand) {
    try {
      const { projectId, retentionEndDate } =
        command.loghistoryProjectRetentionStartedCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Masa pemeliharaan dimulai hingga tanggal ${moment(
        retentionEndDate,
      ).format('DD MMM YYYY')}`;
      const title = 'Mulai Masa Retensi';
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

import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistorySendAdditionalJobCommand } from '../impl/log-history-send-additional-job.command';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistorySendAdditionalJobCommand)
export class LogHistorySendAdditionalJobHandler
  implements ICommandHandler<LogHistorySendAdditionalJobCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  async execute(command: LogHistorySendAdditionalJobCommand) {
    try {
      const { projectId, proName } =
        command.logHistorySendAdditionalJobCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `${proName} mengirimkan proposal penambahan pekerjaan`;
      const title = 'Penambahan Kerja';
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

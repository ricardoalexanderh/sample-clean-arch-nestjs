import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryRejectAdditionalJobCommand } from '../impl/log-history-reject-additional-job.command';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryRejectAdditionalJobCommand)
export class LogHistoryRejectAdditionalJobHandler
  implements ICommandHandler<LogHistoryRejectAdditionalJobCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  async execute(command: LogHistoryRejectAdditionalJobCommand) {
    try {
      const { projectId, ownerName } =
        command.logHistoryRejectAdditionalJobCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `${ownerName} menolak proposal penambahan pekerjaan`;
      const title = 'Penambahan Kerja Ditolak';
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

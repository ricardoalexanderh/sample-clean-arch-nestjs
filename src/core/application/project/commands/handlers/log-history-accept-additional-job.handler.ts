import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryAcceptAdditionalJobCommand } from '../impl/log-history-accept-additional-job.command';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryAcceptAdditionalJobCommand)
export class LogHistoryAcceptAdditionalJobHandler
  implements ICommandHandler<LogHistoryAcceptAdditionalJobCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  async execute(command: LogHistoryAcceptAdditionalJobCommand) {
    try {
      const { projectId, ownerName } =
        command.logHistoryAcceptAdditionalJobCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `${ownerName} menyetujui proposal penambahan pekerjaan`;
      const title = 'Penambahan Kerja Berhasil';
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

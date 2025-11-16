import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryProjectCompletedCommand } from '../impl/log-history-project-completed.command';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryProjectCompletedCommand)
export class LogHistoryProjectCompletedHandler
  implements ICommandHandler<LogHistoryProjectCompletedCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  async execute(command: LogHistoryProjectCompletedCommand) {
    try {
      const { projectId, projectName } =
        command.logHistoryProjectCompletedCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Proyek ${projectName} telah berakhir`;
      const title = 'Proyek Selesai';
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

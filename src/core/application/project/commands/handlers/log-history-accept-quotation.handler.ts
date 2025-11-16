import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryAcceptQuotationCommand } from '../impl/log-history-accept-quotation.command';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryAcceptQuotationCommand)
export class LogHistoryAcceptQuotationHandler
  implements ICommandHandler<LogHistoryAcceptQuotationCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  async execute(command: LogHistoryAcceptQuotationCommand) {
    try {
      const { projectId, projectName } =
        command.logHistoryAcceptQuotationCommandParameter;
      //TODO: Use i18n
      const bodyMessage = `Proyek ${projectName} dimulai`;
      const title = 'Penawaran Proyek Berhasil';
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

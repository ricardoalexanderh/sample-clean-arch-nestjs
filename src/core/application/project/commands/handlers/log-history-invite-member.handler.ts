import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryInviteMemberCommand } from '../impl/log-history-invite-member.command';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryInviteMemberCommand)
export class LogHistoryInviteMemberHandler
  implements ICommandHandler<LogHistoryInviteMemberCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  async execute(command: LogHistoryInviteMemberCommand) {
    try {
      const { userId, inviterName, phoneNumber, projectId, projectName } =
        command.logHistoryInviteMemberCommandParameter;
      const memberEntity =
        await this.prismaRepository.memberEntity.findFirstOrThrow({
          where: {
            projectId,
            userId,
            isActive: true,
            user: {
              isActive: true,
            },
          },
          include: {
            user: true,
          },
        });
      //TODO: Use i18n
      const bodyMessage = `${inviterName} telah mengundang ${phoneNumber} ke proyek ${projectName}`;
      const title = 'Undangan Ikut Proyek';

      await this.prismaRepository.projectHistoryEntity.create({
        data: {
          title,
          description: bodyMessage,
          projectId: projectId,
          audience: memberEntity.user.profileType,
        },
      });
    } catch (error) {
      Logger.log(error);
    }
  }
}

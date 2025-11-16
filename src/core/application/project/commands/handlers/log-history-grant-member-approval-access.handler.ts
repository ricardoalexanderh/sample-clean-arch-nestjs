import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { LogHistoryGrantMemberApprovalAccessCommand } from '../impl/log-history-grant-member-approval-access.command';
import { Logger } from '@nestjs/common';

@CommandHandler(LogHistoryGrantMemberApprovalAccessCommand)
export class LogHistoryGrantMemberApprovalAccessHandler
  implements ICommandHandler<LogHistoryGrantMemberApprovalAccessCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  async execute(command: LogHistoryGrantMemberApprovalAccessCommand) {
    try {
      const { userId, inviterName, phoneNumber, projectId, projectName } =
        command.logHistoryGrantMemberApprovalAccessCommandParameter;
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
      const bodyMessage = `${inviterName} telah memberikan kewenangan project ${projectName} kepada ${phoneNumber}`;
      const title = 'Otoritas Approval';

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

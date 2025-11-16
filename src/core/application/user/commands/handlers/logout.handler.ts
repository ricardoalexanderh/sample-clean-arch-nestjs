import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { LogoutCommand } from '@Application/user/commands/impl/logout.command';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';

@CommandHandler(LogoutCommand)
export class LogoutHandler implements ICommandHandler<LogoutCommand> {
  constructor(private readonly prismaRepository: PrismaRepository) {}

  async execute(command: LogoutCommand) {
    const { userId, deviceType } = command.logoutCommandParameter;

    await this.prismaRepository.userFcmTokenEntity.deleteMany({
      where: { userId, deviceType, isActive: true },
    });
  }
}

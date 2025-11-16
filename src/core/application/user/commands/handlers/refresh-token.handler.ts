import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { RefreshTokenCommand } from '@Application/user/commands/impl/refresh-token.command';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';

@CommandHandler(RefreshTokenCommand)
export class RefreshTokenHandler
  implements ICommandHandler<RefreshTokenCommand>
{
  constructor(private readonly prismaRepository: PrismaRepository) {}

  async execute(command: RefreshTokenCommand) {
    const { userId, deviceType, fcmToken } =
      command.refreshTokenCommandParameter;

    await this.prismaRepository.userFcmTokenEntity.updateMany({
      where: {
        userId,
        deviceType,
        isActive: true,
      },
      data: {
        fcmToken,
      },
    });
  }
}

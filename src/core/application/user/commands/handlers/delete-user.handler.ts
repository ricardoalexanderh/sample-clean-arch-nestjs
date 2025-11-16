import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { DeleteUserCommand } from '@Application/user/commands/impl/delete-user.command';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { ConfigService } from '@nestjs/config';

@CommandHandler(DeleteUserCommand)
export class DeleteUserHandler implements ICommandHandler<DeleteUserCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: DeleteUserCommand) {
    await this.prismaRepository.$transaction(
      async (tx) => {
        const { userId } = command.deleteUserCommandParameter;

        await tx.userEntity.update({
          where: {
            id: userId,
          },
          data: {
            isActive: false,
            updatedAt: new Date(),
          },
        });
        await tx.userFcmTokenEntity.deleteMany({
          where: {
            userId,
          },
        });
      },
      {
        maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
        timeout: this.configService.get<number>('app.dbTimeout'),
      },
    );
  }
}

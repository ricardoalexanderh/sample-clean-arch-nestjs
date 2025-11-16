import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { Prisma } from '@prisma/client';
import { User } from '@Domain/models/user/user.model';
import { UpdateUserCommand } from '@Application/user/commands/impl/update-user.command';

@CommandHandler(UpdateUserCommand)
export class UpdateUserHandler implements ICommandHandler<UpdateUserCommand> {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: UpdateUserCommand) {
    const userId = command.userId;
    const param = command.updateUserCommandParameter;
    const data: Prisma.UserEntityUpdateInput = param;

    const updatedUser = await this.prismaRepository.userEntity.update({
      data: {
        ...data,
        updatedAt: new Date(),
      },
      where: {
        id: userId,
      },
    });
    const userEntity = await this.prismaRepository.userEntity.findFirstOrThrow({
      where: { id: updatedUser.id, isActive: true },
    });

    const UserModel = this.publisher.mergeClassContext(User);
    const userModel = new UserModel(userEntity);
    userModel.onCreated();
    userModel.commit();

    return userEntity;
  }
}

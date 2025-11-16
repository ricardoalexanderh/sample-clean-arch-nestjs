import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { CreateProUserCommand } from '@Application/user/commands/impl/create-pro-user.command';
import { Prisma } from '@prisma/client';
import { User } from '@Domain/models/user/user.model';

@CommandHandler(CreateProUserCommand)
export class CreateProUserHandler
  implements ICommandHandler<CreateProUserCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: CreateProUserCommand) {
    const param = command.createProUserCommandParameter;
    const data: Prisma.UserEntityCreateInput = {
      ...param,
      profileType: command.profileType,
    };

    const userEntity = await this.prismaRepository.userEntity.create({
      data,
    });

    const UserModel = this.publisher.mergeClassContext(User);
    const userModel = new UserModel(userEntity);
    userModel.onCreated();
    userModel.commit();

    return userEntity;
  }
}

import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { CreateHOUserCommand } from '@Application/user/commands/impl/create-ho-user.command';
import { Prisma } from '@prisma/client';
import { User } from '@Domain/models/user/user.model';

@CommandHandler(CreateHOUserCommand)
export class CreateHOUserHandler
  implements ICommandHandler<CreateHOUserCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: CreateHOUserCommand) {
    const param = command.createHOUserCommandParameter;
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

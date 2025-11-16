import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { DeleteProBankAccountCommand } from '@Application/user/commands/impl/delete-pro-bank-account.command';
import { User } from '@Domain/models/user/user.model';

@CommandHandler(DeleteProBankAccountCommand)
export class DeleteProBankAccountHandler
  implements ICommandHandler<DeleteProBankAccountCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: DeleteProBankAccountCommand) {
    const { bankAccountId } = command.deleteProBankAccountCommandParameter;

    const bankAccountEntity =
      await this.prismaRepository.bankAccountEntity.update({
        data: {
          isActive: false,
          updatedAt: new Date(),
        },
        where: {
          bankAccountId,
        },
        include: {
          bank: true,
        },
      });

    const userEntity = await this.prismaRepository.userEntity.findFirstOrThrow({
      where: { id: bankAccountEntity.userId, isActive: true },
    });

    const UserModel = this.publisher.mergeClassContext(User);
    const userModel = new UserModel(userEntity);
    userModel.onBankAccountDeleted(bankAccountEntity);
    userModel.commit();
  }
}

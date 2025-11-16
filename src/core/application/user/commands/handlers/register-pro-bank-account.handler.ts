import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { RegisterProBankAccountCommand } from '@Application/user/commands/impl/register-pro-bank-account.command';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { User } from '@Domain/models/user/user.model';
import { Prisma } from '@prisma/client';

@CommandHandler(RegisterProBankAccountCommand)
export class RegisterProBankAccountHandler
  implements ICommandHandler<RegisterProBankAccountCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: RegisterProBankAccountCommand) {
    const {
      accountName,
      accountNumber,
      userId,
      bankId,
      branchCity,
      isPrimary,
    } = command.registerProBankAccountCommandParameter;

    const data: Prisma.BankAccountEntityCreateWithoutUserInput = {
      accountName: accountName,
      accountNumber: accountNumber,
      bank: {
        connect: {
          id: bankId,
        },
      },
      branchCity: branchCity,
      isPrimary,
    };

    const userEntity = await this.prismaRepository.userEntity.update({
      where: {
        id: userId,
      },
      data: {
        bankAccount: {
          create: data,
        },
      },
      include: {
        bankAccount: {
          where: {
            bankId: bankId,
            accountNumber: accountNumber,
            isActive: true,
          },
        },
      },
    });

    const bankAccountEntity =
      await this.prismaRepository.bankAccountEntity.findUniqueOrThrow({
        where: {
          bankAccountId:
            userEntity.bankAccount[userEntity.bankAccount.length - 1]
              .bankAccountId,
        },
        include: { bank: true },
      });

    const UserModel = this.publisher.mergeClassContext(User);
    const userModel = new UserModel(userEntity);
    userModel.onBankAccountCreated(bankAccountEntity);
    userModel.commit();
  }
}

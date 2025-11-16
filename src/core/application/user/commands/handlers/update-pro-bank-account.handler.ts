import { ICommandHandler, CommandHandler, EventPublisher } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { UpdateProBankAccountCommand } from '@Application/user/commands/impl/update-pro-bank-account.command';
import { AuthService } from '@Application/common/interfaces/auth.service';
import { ConfigService } from '@nestjs/config';
import { User } from '@Domain/models/user/user.model';

@CommandHandler(UpdateProBankAccountCommand)
export class UpdateProBankAccountHandler
  implements ICommandHandler<UpdateProBankAccountCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly authService: AuthService,
    private readonly publisher: EventPublisher,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: UpdateProBankAccountCommand) {
    await this.prismaRepository.$transaction(
      async (tx) => {
        const {
          userId,
          bankAccountId,
          accountName,
          accountNumber,
          bankId,
          branchCity,
          isPrimary,
        } = command.updateProBankAccountCommandParameter;

        let isPrimaryFlag = isPrimary;

        if (!isPrimary) {
          const bankAccountCount = await tx.bankAccountEntity.count({
            where: {
              userId,
              isActive: true,
            },
          });

          if (bankAccountCount === 1) {
            isPrimaryFlag = true;
          }
        } else {
          await tx.bankAccountEntity.updateMany({
            data: {
              isPrimary: false,
              updatedAt: new Date(),
            },
            where: {
              userId,
            },
          });
        }

        const bankAccountEntity = await tx.bankAccountEntity.update({
          data: {
            accountName,
            accountNumber,
            bankId,
            branchCity,
            isPrimary: isPrimaryFlag,
            updatedAt: new Date(),
          },
          where: {
            bankAccountId,
          },
          include: {
            bank: true,
          },
        });

        const userEntity =
          await this.prismaRepository.userEntity.findFirstOrThrow({
            where: { id: userId, isActive: true },
          });

        const UserModel = this.publisher.mergeClassContext(User);
        const userModel = new UserModel(userEntity);
        userModel.onBankAccountUpdated(bankAccountEntity);
        userModel.commit();
      },
      {
        maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
        timeout: this.configService.get<number>('app.dbTimeout'),
      },
    );
  }
}

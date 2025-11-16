import { ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { PrismaRepository } from '@Infrastructure/repositories/prisma.repository';
import { TestFindOrCreateOwnerCommand } from '../impl/test-find-or-create-owner.command';
import { ProfileType } from '@Domain/common/enums/profile-type.enum';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { getAlternativePhoneFormat } from '@Application/common/utils/phone-number.util';

@CommandHandler(TestFindOrCreateOwnerCommand)
export class TestFindOrCreateOwnerHandler
  implements ICommandHandler<TestFindOrCreateOwnerCommand>
{
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: TestFindOrCreateOwnerCommand) {
    return await this.prismaRepository.$transaction(
      async (tx) => {
        const { ownerEmail, ownerMobilePhone, ownerName } =
          command.testFindOrCreateOwnerCommandParameter;

        const alternativePhone = getAlternativePhoneFormat(ownerMobilePhone);

        let ownerUser = await tx.userEntity.findFirst({
          where: {
            OR: [
              { mobilePhone: ownerMobilePhone },
              { mobilePhone: alternativePhone },
              //{ email: ownerEmail },
            ],
            isActive: true,
            profileType: ProfileType.HomeOwner,
          },
        });

        if (!ownerUser) {
          Logger.log('No User Found');
          /*ownerUser = await tx.userEntity.create({
            data: {
              email: ownerEmail,
              mobilePhone: ownerMobilePhone,
              name: ownerName,
              profileType: ProfileType.HomeOwner,
            },
          });*/
        }

        return {
          found: ownerUser.id !== undefined && ownerUser.createdAt < ownerUser.updatedAt,
          user: {
            id: ownerUser.id,
            email: ownerUser.email,
            mobilePhone: ownerUser.mobilePhone,
            name: ownerUser.name,
            createdAt: ownerUser.createdAt,
            updatedAt: ownerUser.updatedAt,
          },
        };
      },
      {
        maxWait: this.configService.get<number>('app.dbMaxWaitTime'),
        timeout: this.configService.get<number>('app.dbTimeout'),
      },
    );
  }
}

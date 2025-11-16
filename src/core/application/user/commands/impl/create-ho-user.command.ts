import { BaseCommand } from '@Application/common/base.command';
import { ProfileType } from '@Domain/common/enums/profile-type.enum';
import { Prisma } from '@prisma/client';

type CreateHOUserCommandParameter = Omit<
  Prisma.UserEntityCreateInput,
  'profileType' | 'bankAccount'
>;

export class CreateHOUserCommand extends BaseCommand {
  get profileType(): ProfileType {
    return ProfileType.HomeOwner;
  }

  constructor(
    readonly createHOUserCommandParameter: CreateHOUserCommandParameter,
  ) {
    super();
  }
}

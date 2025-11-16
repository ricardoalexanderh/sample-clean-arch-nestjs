import { BaseCommand } from '@Application/common/base.command';
import { ProfileType } from '@Domain/common/enums/profile-type.enum';
import { Prisma } from '@prisma/client';

type CreateProUserCommandParameter = Omit<
  Prisma.UserEntityCreateInput,
  'profileType' | 'bankAccount'
>;

export class CreateProUserCommand extends BaseCommand {
  get profileType(): ProfileType {
    return ProfileType.Professional;
  }

  constructor(
    readonly createProUserCommandParameter: CreateProUserCommandParameter,
  ) {
    super();
  }
}

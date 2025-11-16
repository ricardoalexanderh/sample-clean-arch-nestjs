import { BaseCommand } from '@Application/common/base.command';
import { Prisma } from '@prisma/client';

type UpdateUserCommandParameter = Omit<
  Prisma.UserEntityUpdateInput,
  'bankAccount'
  //'profileType' | 'bankAccount'
>;

export class UpdateUserCommand extends BaseCommand {
  constructor(
    readonly userId: number,
    readonly updateUserCommandParameter: UpdateUserCommandParameter,
  ) {
    super();
  }
}

import { BaseCommand } from '@Application/common/base.command';
import { UserId } from '@Application/common/dtos/user-id.dto';
import { RegisterProBankAccountDto } from '@Application/user/dtos/inputs/register-pro-bank-account.dto';

type RegisterProBankAccountCommandParameter = UserId &
  RegisterProBankAccountDto;

export class RegisterProBankAccountCommand extends BaseCommand {
  constructor(
    readonly registerProBankAccountCommandParameter: RegisterProBankAccountCommandParameter,
  ) {
    super();
  }
}

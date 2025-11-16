import { BaseCommand } from '@Application/common/base.command';
import { BankAccountId } from '@Application/common/dtos/bank-account-id.dto';
import { UserId } from '@Application/common/dtos/user-id.dto';
import { UpdateProBankAccountDto } from '@Application/user/dtos/inputs/update-pro-bank-account.dto';

type UpdateProBankAccountCommandParameter = UserId &
  BankAccountId &
  UpdateProBankAccountDto;

export class UpdateProBankAccountCommand extends BaseCommand {
  constructor(
    readonly updateProBankAccountCommandParameter: UpdateProBankAccountCommandParameter,
  ) {
    super();
  }
}

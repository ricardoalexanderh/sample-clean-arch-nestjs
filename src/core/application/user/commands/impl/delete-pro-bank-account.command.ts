import { BaseCommand } from '@Application/common/base.command';
import { BankAccountId } from '@Application/common/dtos/bank-account-id.dto';

type DeleteProBankAccountCommandParameter = BankAccountId;

export class DeleteProBankAccountCommand extends BaseCommand {
  constructor(
    readonly deleteProBankAccountCommandParameter: DeleteProBankAccountCommandParameter,
  ) {
    super();
  }
}

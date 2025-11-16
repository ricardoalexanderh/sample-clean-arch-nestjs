import { BaseCommand } from '@Application/common/base.command';

type LogHistoryAddBankAccountCommandParameter = {
  projectId: number;
  bankName: string;
};

export class LogHistoryAddBankAccountCommand extends BaseCommand {
  constructor(
    readonly logHistoryAddBankAccountCommandParameter: LogHistoryAddBankAccountCommandParameter,
  ) {
    super();
  }
}

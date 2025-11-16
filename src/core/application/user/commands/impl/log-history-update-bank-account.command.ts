import { BaseCommand } from '@Application/common/base.command';

type LogHistoryUpdateBankAccountCommandParameter = {
  projectId: number;
  bankName: string;
};

export class LogHistoryUpdateBankAccountCommand extends BaseCommand {
  constructor(
    readonly logHistoryUpdateBankAccountCommandParameter: LogHistoryUpdateBankAccountCommandParameter,
  ) {
    super();
  }
}

import { BaseCommand } from '@Application/common/base.command';

type LogHistoryDeleteBankAccountCommandParameter = {
  projectId: number;
  bankName: string;
};

export class LogHistoryDeleteBankAccountCommand extends BaseCommand {
  constructor(
    readonly logHistoryDeleteBankAccountCommandParameter: LogHistoryDeleteBankAccountCommandParameter,
  ) {
    super();
  }
}

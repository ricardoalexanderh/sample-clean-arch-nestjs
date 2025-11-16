import { BaseCommand } from '@Application/common/base.command';

type LogHistoryWithdrawDepositCommandParameter = {
  projectId: number;
  amount: number;
};

export class LogHistoryWithdrawDepositCommand extends BaseCommand {
  constructor(
    readonly logHistoryWithdrawDepositCommandParameter: LogHistoryWithdrawDepositCommandParameter,
  ) {
    super();
  }
}

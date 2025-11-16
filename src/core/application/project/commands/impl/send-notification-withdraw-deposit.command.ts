import { BaseCommand } from '@Application/common/base.command';

type SendNotificationWithdrawDepositCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
  amount: number;
};

export class SendNotificationWithdrawDepositCommand extends BaseCommand {
  constructor(
    readonly sendNotificationWithdrawDepositCommandParameter: SendNotificationWithdrawDepositCommandParameter,
  ) {
    super();
  }
}

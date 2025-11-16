import { BaseCommand } from '@Application/common/base.command';

type SendEmailNotificationWithdrawDepositCommandParameter = {
  userId: number;
  projectId: number;
  uniqueProjectName: string;
  requestAmount: number;
  paymentRequestId: number;
  feeAmount: number;
  retentionAmount: number;
  pphAmount: number;
  ppnAmount: number;
  finalAmount: number;
  createdAt: Date;
  bankAccountId: number;
};

export class SendEmailNotificationWithdrawDepositCommand extends BaseCommand {
  constructor(
    readonly sendEmailNotificationWithdrawDepositCommandParameter: SendEmailNotificationWithdrawDepositCommandParameter,
  ) {
    super();
  }
}

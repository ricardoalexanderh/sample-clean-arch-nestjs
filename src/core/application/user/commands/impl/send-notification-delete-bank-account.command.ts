import { BaseCommand } from '@Application/common/base.command';

type SendNotificationDeleteBankAccountCommandParameter = {
  userId: number;
  bankName: string;
};

export class SendNotificationDeleteBankAccountCommand extends BaseCommand {
  constructor(
    readonly sendNotificationDeleteBankAccountCommandParameter: SendNotificationDeleteBankAccountCommandParameter,
  ) {
    super();
  }
}

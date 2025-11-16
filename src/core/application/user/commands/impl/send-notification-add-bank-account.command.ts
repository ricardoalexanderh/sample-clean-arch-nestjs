import { BaseCommand } from '@Application/common/base.command';

type SendNotificationAddBankAccountCommandParameter = {
  userId: number;
  bankName: string;
};

export class SendNotificationAddBankAccountCommand extends BaseCommand {
  constructor(
    readonly sendNotificationAddBankAccountCommandParameter: SendNotificationAddBankAccountCommandParameter,
  ) {
    super();
  }
}

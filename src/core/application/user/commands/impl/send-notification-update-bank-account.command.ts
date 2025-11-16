import { BaseCommand } from '@Application/common/base.command';

type SendNotificationUpdateBankAccountCommandParameter = {
  userId: number;
  bankName: string;
};

export class SendNotificationUpdateBankAccountCommand extends BaseCommand {
  constructor(
    readonly sendNotificationUpdateBankAccountCommandParameter: SendNotificationUpdateBankAccountCommandParameter,
  ) {
    super();
  }
}

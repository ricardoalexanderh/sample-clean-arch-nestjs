import { BaseCommand } from '@Application/common/base.command';

type SendNotificationSendQuotationCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
  proName: string;
};

export class SendNotificationSendQuotationCommand extends BaseCommand {
  constructor(
    readonly sendNotificationSendQuotationCommandParameter: SendNotificationSendQuotationCommandParameter,
  ) {
    super();
  }
}

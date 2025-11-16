import { BaseCommand } from '@Application/common/base.command';

type SendNotificationRejectQuotationCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
};

export class SendNotificationRejectQuotationCommand extends BaseCommand {
  constructor(
    readonly sendNotificationRejectQuotationCommandParameter: SendNotificationRejectQuotationCommandParameter,
  ) {
    super();
  }
}

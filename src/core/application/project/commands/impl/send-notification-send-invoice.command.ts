import { BaseCommand } from '@Application/common/base.command';

type SendNotificationSendInvoiceCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
  termNumber: number;
};

export class SendNotificationSendInvoiceCommand extends BaseCommand {
  constructor(
    readonly sendNotificationSendInvoiceCommandParameter: SendNotificationSendInvoiceCommandParameter,
  ) {
    super();
  }
}

import { BaseCommand } from '@Application/common/base.command';

type SendNotificationInvoiceFullyPaidCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
  termNumber: number;
};

export class SendNotificationInvoiceFullyPaidCommand extends BaseCommand {
  constructor(
    readonly sendNotificationInvoiceFullyPaidCommandParameter: SendNotificationInvoiceFullyPaidCommandParameter,
  ) {
    super();
  }
}

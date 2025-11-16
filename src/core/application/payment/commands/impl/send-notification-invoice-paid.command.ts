import { BaseCommand } from '@Application/common/base.command';

type SendNotificationInvoicePaidCommandParameter = {
  proUserId: number;
  ownerUserId: number;
  projectId: number;
  projectName: string;
  invoiceId: number;
  invoiceNumber: string;
  paymentStageNumber: number;
};

export class SendNotificationInvoicePaidCommand extends BaseCommand {
  constructor(
    readonly sendNotificationInvoicePaidCommandParameter: SendNotificationInvoicePaidCommandParameter,
  ) {
    super();
  }
}

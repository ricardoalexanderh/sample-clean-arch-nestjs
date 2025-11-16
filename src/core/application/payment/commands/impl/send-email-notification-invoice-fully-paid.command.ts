import { BaseCommand } from '@Application/common/base.command';

type SendEmailNotificationInvoiceFullyPaidCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
  termNumber: number;
  invoiceNumber: string;
};

export class SendEmailNotificationInvoiceFullyPaidCommand extends BaseCommand {
  constructor(
    readonly sendEmailNotificationInvoiceFullyPaidCommandParameter: SendEmailNotificationInvoiceFullyPaidCommandParameter,
  ) {
    super();
  }
}

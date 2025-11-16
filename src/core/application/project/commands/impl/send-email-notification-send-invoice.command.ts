import { BaseCommand } from '@Application/common/base.command';

type SendEmailNotificationSendInvoiceCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
  uniqueProjectName: string;
  termNumber: number;
  invoiceNumber: string;
  amount: number;
  amountAfterTax: number;
  dueDate: Date;
};

export class SendEmailNotificationSendInvoiceCommand extends BaseCommand {
  constructor(
    readonly sendEmailNotificationSendInvoiceCommandParameter: SendEmailNotificationSendInvoiceCommandParameter,
  ) {
    super();
  }
}

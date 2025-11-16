import { BaseCommand } from '@Application/common/base.command';

type SendEmailNotificationInvoicePaidCommandParameter = {
  proUserId: number;
  ownerUserId: number;
  projectId: number;
  projectName: string;
  uniqueProjectName: string;
  invoiceId: number;
  invoiceNumber: string;
  paymentStageNumber: number;
  paymentAmount: number;
  paymentDate: Date;
};

export class SendEmailNotificationInvoicePaidCommand extends BaseCommand {
  constructor(
    readonly sendEmailNotificationInvoicePaidCommandParameter: SendEmailNotificationInvoicePaidCommandParameter,
  ) {
    super();
  }
}

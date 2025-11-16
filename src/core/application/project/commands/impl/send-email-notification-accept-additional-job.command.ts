import { BaseCommand } from '@Application/common/base.command';
import { Decimal } from '@prisma/client/runtime/library';

type SendEmailNotificationAcceptAdditionalJobCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
  additionalInvoices: {
    invoiceNumber: string;
    termNumber: number;
    invoiceDate: Date;
    amount: number;
    amountAfterTax: number;
  }[];
};

export class SendEmailNotificationAcceptAdditionalJobCommand extends BaseCommand {
  constructor(
    readonly sendEmailNotificationAcceptAdditionalJobCommandParameter: SendEmailNotificationAcceptAdditionalJobCommandParameter,
  ) {
    super();
  }
}

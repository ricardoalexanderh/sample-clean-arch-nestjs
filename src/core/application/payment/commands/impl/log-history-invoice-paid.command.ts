import { BaseCommand } from '@Application/common/base.command';

type LogHistoryInvoicePaidCommandParameter = {
  projectId: number;
  invoiceId: number;
  invoiceNumber: string;
  paymentStageNumber: number;
  ownerUserId: number;
};

export class LogHistoryInvoicePaidCommand extends BaseCommand {
  constructor(
    readonly logHistoryInvoicePaidCommandParameter: LogHistoryInvoicePaidCommandParameter,
  ) {
    super();
  }
}

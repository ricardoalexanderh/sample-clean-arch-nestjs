import { BaseCommand } from '@Application/common/base.command';

type SendNotificationAcceptQuotationCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
  invoiceNumber: string;
};

export class SendNotificationAcceptQuotationCommand extends BaseCommand {
  constructor(
    readonly sendNotificationAcceptQuotationCommandParameter: SendNotificationAcceptQuotationCommandParameter,
  ) {
    super();
  }
}

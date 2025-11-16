import { BaseCommand } from '@Application/common/base.command';

type SendEmailNotificationSendQuotationCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
};

export class SendEmailNotificationSendQuotationCommand extends BaseCommand {
  constructor(
    readonly sendEmailNotificationSendQuotationCommandParameter: SendEmailNotificationSendQuotationCommandParameter,
  ) {
    super();
  }
}

import { BaseCommand } from '@Application/common/base.command';

type SendEmailNotificationAcceptQuotationCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
  uniqueProjectName: string;
};

export class SendEmailNotificationAcceptQuotationCommand extends BaseCommand {
  constructor(
    readonly sendEmailNotificationAcceptQuotationCommandParameter: SendEmailNotificationAcceptQuotationCommandParameter,
  ) {
    super();
  }
}

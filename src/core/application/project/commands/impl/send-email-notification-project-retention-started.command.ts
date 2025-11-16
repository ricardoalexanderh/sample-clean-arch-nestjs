import { BaseCommand } from '@Application/common/base.command';

type SendEmailNotificationProjectRetentionStartedCommandParameter = {
  ownerUserId: number;
  proUserId: number;
  projectId: number;
  projectName: string;
  retentionDuration: number;
};

export class SendEmailNotificationProjectRetentionStartedCommand extends BaseCommand {
  constructor(
    readonly sendEmailNotificationProjectRetentionStartedCommandParameter: SendEmailNotificationProjectRetentionStartedCommandParameter,
  ) {
    super();
  }
}

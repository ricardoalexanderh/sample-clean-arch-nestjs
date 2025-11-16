import { BaseCommand } from '@Application/common/base.command';

type SendEmailNotificationProjectRetentionCompletedCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
};

export class SendEmailNotificationProjectRetentionCompletedCommand extends BaseCommand {
  constructor(
    readonly sendEmailNotificationProjectRetentionCompletedCommandParameter: SendEmailNotificationProjectRetentionCompletedCommandParameter,
  ) {
    super();
  }
}

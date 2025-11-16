import { BaseCommand } from '@Application/common/base.command';

type SendNotificationProjectRetentionCompletedCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
};

export class SendNotificationProjectRetentionCompletedCommand extends BaseCommand {
  constructor(
    readonly sendNotificationProjectRetentionCompletedCommandParameter: SendNotificationProjectRetentionCompletedCommandParameter,
  ) {
    super();
  }
}

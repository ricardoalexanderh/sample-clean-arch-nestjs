import { BaseCommand } from '@Application/common/base.command';

type SendNotificationProjectRetentionStartedCommandParameter = {
  ownerUserId: number;
  proUserId: number;
  projectId: number;
  projectName: string;
  retentionEndDate: Date;
};

export class SendNotificationProjectRetentionStartedCommand extends BaseCommand {
  constructor(
    readonly sendNotificationProjectRetentionStartedCommandParameter: SendNotificationProjectRetentionStartedCommandParameter,
  ) {
    super();
  }
}

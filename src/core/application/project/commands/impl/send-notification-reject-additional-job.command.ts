import { BaseCommand } from '@Application/common/base.command';

type SendNotificationRejectAdditionalJobCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
};

export class SendNotificationRejectAdditionalJobCommand extends BaseCommand {
  constructor(
    readonly sendNotificationRejectAdditionalJobCommandParameter: SendNotificationRejectAdditionalJobCommandParameter,
  ) {
    super();
  }
}

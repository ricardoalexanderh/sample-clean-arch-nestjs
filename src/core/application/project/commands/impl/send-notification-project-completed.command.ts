import { BaseCommand } from '@Application/common/base.command';

type SendNotificationProjectCompletedCommandParameter = {
  ownerUserId: number;
  proUserId: number;
  projectId: number;
  projectName: string;
};

export class SendNotificationProjectCompletedCommand extends BaseCommand {
  constructor(
    readonly sendNotificationProjectCompletedCommandParameter: SendNotificationProjectCompletedCommandParameter,
  ) {
    super();
  }
}

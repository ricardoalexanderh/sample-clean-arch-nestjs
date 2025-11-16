import { BaseCommand } from '@Application/common/base.command';

type SendNotificationSendAdditionalJobCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
  proName: string;
};

export class SendNotificationSendAdditionalJobCommand extends BaseCommand {
  constructor(
    readonly sendNotificationSendAdditionalJobCommandParameter: SendNotificationSendAdditionalJobCommandParameter,
  ) {
    super();
  }
}

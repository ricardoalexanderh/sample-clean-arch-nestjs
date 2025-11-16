import { BaseCommand } from '@Application/common/base.command';

type SendNotificationAcceptAdditionalJobCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
};

export class SendNotificationAcceptAdditionalJobCommand extends BaseCommand {
  constructor(
    readonly sendNotificationAcceptAdditionalJobCommandParameter: SendNotificationAcceptAdditionalJobCommandParameter,
  ) {
    super();
  }
}

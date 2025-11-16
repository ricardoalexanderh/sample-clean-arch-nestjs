import { BaseCommand } from '@Application/common/base.command';

type SendNotificationInviteMemberCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
};

export class SendNotificationInviteMemberCommand extends BaseCommand {
  constructor(
    readonly sendNotificationInviteMemberCommandParameter: SendNotificationInviteMemberCommandParameter,
  ) {
    super();
  }
}

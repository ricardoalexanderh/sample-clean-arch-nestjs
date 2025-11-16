import { BaseCommand } from '@Application/common/base.command';

type SendNotificationGrantMemberApprovalAccessCommandParameter = {
  userId: number;
  projectId: number;
  projectName: string;
  ownerName: string;
  proName: string;
};

export class SendNotificationGrantMemberApprovalAccessCommand extends BaseCommand {
  constructor(
    readonly sendNotificationGrantMemberApprovalAccessCommandParameter: SendNotificationGrantMemberApprovalAccessCommandParameter,
  ) {
    super();
  }
}

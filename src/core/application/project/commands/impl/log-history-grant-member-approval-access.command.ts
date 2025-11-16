import { BaseCommand } from '@Application/common/base.command';

type LogHistoryGrantMemberApprovalAccessCommandParameter = {
  userId: number;
  inviterName: string;
  projectId: number;
  projectName: string;
  phoneNumber: string;
};

export class LogHistoryGrantMemberApprovalAccessCommand extends BaseCommand {
  constructor(
    readonly logHistoryGrantMemberApprovalAccessCommandParameter: LogHistoryGrantMemberApprovalAccessCommandParameter,
  ) {
    super();
  }
}

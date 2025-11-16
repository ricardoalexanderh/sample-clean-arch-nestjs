import { BaseCommand } from '@Application/common/base.command';

type LogHistoryInviteMemberCommandParameter = {
  userId: number;
  inviterName: string;
  projectId: number;
  projectName: string;
  phoneNumber: string;
};

export class LogHistoryInviteMemberCommand extends BaseCommand {
  constructor(
    readonly logHistoryInviteMemberCommandParameter: LogHistoryInviteMemberCommandParameter,
  ) {
    super();
  }
}

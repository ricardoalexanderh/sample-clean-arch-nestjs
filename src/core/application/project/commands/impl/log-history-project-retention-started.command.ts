import { BaseCommand } from '@Application/common/base.command';

type LogHistoryProjectRetentionStartedCommandParameter = {
  projectId: number;
  retentionEndDate: Date;
};

export class LogHistoryProjectRetentionStartedCommand extends BaseCommand {
  constructor(
    readonly loghistoryProjectRetentionStartedCommandParameter: LogHistoryProjectRetentionStartedCommandParameter,
  ) {
    super();
  }
}

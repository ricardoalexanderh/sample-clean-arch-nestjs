import { BaseCommand } from '@Application/common/base.command';

type LogHistoryProjectRetentionCompletedCommandParameter = {
  projectId: number;
  projectName: string;
};

export class LogHistoryProjectRetentionCompletedCommand extends BaseCommand {
  constructor(
    readonly loghistoryProjectRetentionCompletedCommandParameter: LogHistoryProjectRetentionCompletedCommandParameter,
  ) {
    super();
  }
}

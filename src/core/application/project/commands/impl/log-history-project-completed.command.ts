import { BaseCommand } from '@Application/common/base.command';

type LogHistoryProjectCompletedCommandParameter = {
  projectId: number;
  projectName: string;
};

export class LogHistoryProjectCompletedCommand extends BaseCommand {
  constructor(
    readonly logHistoryProjectCompletedCommandParameter: LogHistoryProjectCompletedCommandParameter,
  ) {
    super();
  }
}

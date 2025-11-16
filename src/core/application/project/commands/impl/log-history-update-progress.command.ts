import { BaseCommand } from '@Application/common/base.command';

type LogHistoryUpdateProgressCommandParameter = {
  projectId: number;
  proName: string;
  taskName: string;
  progressPercentage: number;
};

export class LogHistoryUpdateProgressCommand extends BaseCommand {
  constructor(
    readonly logHistoryUpdateProgressCommandParameter: LogHistoryUpdateProgressCommandParameter,
  ) {
    super();
  }
}

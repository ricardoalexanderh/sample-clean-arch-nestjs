import { BaseCommand } from '@Application/common/base.command';

type LogHistoryRejectUpdateProgressCommandParameter = {
  projectId: number;
  ownerName: string;
  taskName: string;
  progressPercentage: number;
};

export class LogHistoryRejectUpdateProgressCommand extends BaseCommand {
  constructor(
    readonly logHistoryRejectUpdateProgressCommandParameter: LogHistoryRejectUpdateProgressCommandParameter,
  ) {
    super();
  }
}

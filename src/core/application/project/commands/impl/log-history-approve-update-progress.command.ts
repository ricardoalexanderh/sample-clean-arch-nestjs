import { BaseCommand } from '@Application/common/base.command';

type LogHistoryApproveUpdateProgressCommandParameter = {
  projectId: number;
  ownerName: string;
  taskName: string;
  progressPercentage: number;
};

export class LogHistoryApproveUpdateProgressCommand extends BaseCommand {
  constructor(
    readonly logHistoryApproveUpdateProgressCommandParameter: LogHistoryApproveUpdateProgressCommandParameter,
  ) {
    super();
  }
}

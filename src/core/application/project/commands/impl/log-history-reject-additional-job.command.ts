import { BaseCommand } from '@Application/common/base.command';

type LogHistoryRejectAdditionalJobCommandParameter = {
  projectId: number;
  ownerName: string;
};

export class LogHistoryRejectAdditionalJobCommand extends BaseCommand {
  constructor(
    readonly logHistoryRejectAdditionalJobCommandParameter: LogHistoryRejectAdditionalJobCommandParameter,
  ) {
    super();
  }
}

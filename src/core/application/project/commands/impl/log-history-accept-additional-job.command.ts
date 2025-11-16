import { BaseCommand } from '@Application/common/base.command';

type LogHistoryAcceptAdditionalJobCommandParameter = {
  projectId: number;
  ownerName: string;
};

export class LogHistoryAcceptAdditionalJobCommand extends BaseCommand {
  constructor(
    readonly logHistoryAcceptAdditionalJobCommandParameter: LogHistoryAcceptAdditionalJobCommandParameter,
  ) {
    super();
  }
}

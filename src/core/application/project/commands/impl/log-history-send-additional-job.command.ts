import { BaseCommand } from '@Application/common/base.command';

type LogHistorySendAdditionalJobCommandParameter = {
  projectId: number;
  proName: string;
};

export class LogHistorySendAdditionalJobCommand extends BaseCommand {
  constructor(
    readonly logHistorySendAdditionalJobCommandParameter: LogHistorySendAdditionalJobCommandParameter,
  ) {
    super();
  }
}

import { BaseCommand } from '@Application/common/base.command';

type LogHistoryAcceptQuotationCommandParameter = {
  projectId: number;
  projectName: string;
};

export class LogHistoryAcceptQuotationCommand extends BaseCommand {
  constructor(
    readonly logHistoryAcceptQuotationCommandParameter: LogHistoryAcceptQuotationCommandParameter,
  ) {
    super();
  }
}

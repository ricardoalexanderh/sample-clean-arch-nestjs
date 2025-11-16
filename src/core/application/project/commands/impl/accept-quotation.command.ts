import { BaseCommand } from '@Application/common/base.command';
import { ProjectId } from '@Application/common/dtos/project-id.dto';

type AcceptQuotationCommandParameter = ProjectId;

export class AcceptQuotationCommand extends BaseCommand {
  constructor(
    readonly acceptQuotationCommandParameter: AcceptQuotationCommandParameter,
  ) {
    super();
  }
}

import { BaseCommand } from '@Application/common/base.command';
import { ProjectId } from '@Application/common/dtos/project-id.dto';
import { RejectQuotationDto } from '@Application/project/dtos/inputs/reject-quotation.dto';

type RejectQuotationCommandParameter = ProjectId & RejectQuotationDto;

export class RejectQuotationCommand extends BaseCommand {
  constructor(
    readonly rejectQuotationCommandParameter: RejectQuotationCommandParameter,
  ) {
    super();
  }
}

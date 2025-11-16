import { BaseCommand } from '@Application/common/base.command';
import { ProjectId } from '@Application/common/dtos/project-id.dto';
import { UserId } from '@Application/common/dtos/user-id.dto';
import { SubmitAdditionalQuotationDto } from '@Application/project/dtos/inputs/submit-additional-quotation.dto';

type SubmitAdditionalQuotationCommandParameter = UserId &
  ProjectId &
  SubmitAdditionalQuotationDto;

export class SubmitAdditionalQuotationCommand extends BaseCommand {
  constructor(
    readonly submitAdditionalQuotationCommandParameter: SubmitAdditionalQuotationCommandParameter,
  ) {
    super();
  }
}

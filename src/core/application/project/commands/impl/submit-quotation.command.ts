import { BaseCommand } from '@Application/common/base.command';
import { OptionalProjectId } from '@Application/common/dtos/optional-project-id.dto';
import { UserId } from '@Application/common/dtos/user-id.dto';
import { SubmitQuotationDto } from '@Application/project/dtos/inputs/submit-quotation.dto';

type SubmitQuotationCommandParameter = UserId &
  OptionalProjectId &
  SubmitQuotationDto;

export class SubmitQuotationCommand extends BaseCommand {
  constructor(
    readonly submitQuotationCommandParameter: SubmitQuotationCommandParameter,
  ) {
    super();
  }
}

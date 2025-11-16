import { BaseCommand } from '@Application/common/base.command';
import { ProjectInvoiceId } from '@Application/common/dtos/project-invoice-id.dto';
import { RatingInvoiceDto } from '@Application/project/dtos/inputs/rating-invoice.dto';

type RatingInvoiceCommandParameter = ProjectInvoiceId & RatingInvoiceDto;

export class RatingInvoiceCommand extends BaseCommand {
  constructor(
    readonly ratingInvoiceCommandParameter: RatingInvoiceCommandParameter,
  ) {
    super();
  }
}

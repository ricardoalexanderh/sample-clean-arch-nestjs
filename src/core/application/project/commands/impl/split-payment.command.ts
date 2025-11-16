import { BaseCommand } from '@Application/common/base.command';
import { ProjectInvoiceId } from '@Application/common/dtos/project-invoice-id.dto';
import { SplitPaymentDto } from '@Application/project/dtos/inputs/split-payment.dto';

type SplitPaymentCommandParameter = ProjectInvoiceId & SplitPaymentDto;

export class SplitPaymentCommand extends BaseCommand {
  constructor(
    readonly splitPaymentCommandParameter: SplitPaymentCommandParameter,
  ) {
    super();
  }
}

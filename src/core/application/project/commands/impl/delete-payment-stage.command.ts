import { BaseCommand } from '@Application/common/base.command';
import { ProjectInvoiceStageId } from '@Application/common/dtos/project-invoice-stage-id.dto';

type DeletePaymentStageCommandParameter = ProjectInvoiceStageId;

export class DeletePaymentStageCommand extends BaseCommand {
  constructor(
    readonly deletePaymentStageCommandParameter: DeletePaymentStageCommandParameter,
  ) {
    super();
  }
}

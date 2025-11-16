import { BaseCommand } from '@Application/common/base.command';
import { ProjectInvoiceId } from '@Application/common/dtos/project-invoice-id.dto';

type SendInvoiceCommandParameter = ProjectInvoiceId;

export class SendInvoiceCommand extends BaseCommand {
  constructor(
    readonly sendInvoiceCommandParameter: SendInvoiceCommandParameter,
  ) {
    super();
  }
}

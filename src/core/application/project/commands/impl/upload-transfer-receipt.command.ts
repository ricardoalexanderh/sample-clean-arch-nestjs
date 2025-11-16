import { BaseCommand } from '@Application/common/base.command';
import { ProjectInvoiceStageBankId } from '@Application/common/dtos/project-invoice-stage-bank-id.dto';
import { UploadTransferReceiptDto } from '@Application/project/dtos/inputs/upload-transfer-receipt.dto';

type UploadTransferReceiptCommandParameter = ProjectInvoiceStageBankId &
  UploadTransferReceiptDto;

export class UploadTransferReceiptCommand extends BaseCommand {
  constructor(
    readonly uploadTransferReceiptCommandParameter: UploadTransferReceiptCommandParameter,
  ) {
    super();
  }
}

import { BaseQuery } from '@Application/common/base.query';
import { ProjectInvoiceStageBankId } from '@Application/common/dtos/project-invoice-stage-bank-id.dto';

type GetTransferHowToPayQueryParameter = ProjectInvoiceStageBankId;

export class GetTransferHowToPayQuery extends BaseQuery {
  constructor(
    readonly getTransferHowToPayQueryParameter: GetTransferHowToPayQueryParameter,
  ) {
    super();
  }
}

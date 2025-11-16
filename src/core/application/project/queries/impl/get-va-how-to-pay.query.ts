import { BaseQuery } from '@Application/common/base.query';
import { ProjectInvoiceStageVaBankId } from '@Application/common/dtos/project-invoice-stage-va-bank-id.dto';

type GetVaHowToPayQueryParameter = ProjectInvoiceStageVaBankId;

export class GetVaHowToPayQuery extends BaseQuery {
  constructor(
    readonly getVaHowToPayQueryParameter: GetVaHowToPayQueryParameter,
  ) {
    super();
  }
}

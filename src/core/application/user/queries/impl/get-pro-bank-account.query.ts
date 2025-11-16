import { BaseQuery } from '@Application/common/base.query';
import { UserId } from '@Application/common/dtos/user-id.dto';

type GetProBankAccountQueryParameter = UserId;

export class GetProBankAccountQuery extends BaseQuery {
  constructor(
    readonly getProBankAccountQueryParameter: GetProBankAccountQueryParameter,
  ) {
    super();
  }
}

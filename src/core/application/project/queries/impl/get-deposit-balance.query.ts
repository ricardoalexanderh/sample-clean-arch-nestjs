import { BaseQuery } from '@Application/common/base.query';
import { ProjectId } from '@Application/common/dtos/project-id.dto';

type GetDepositBalanceQueryParameter = ProjectId;

export class GetDepositBalanceQuery extends BaseQuery {
  constructor(
    readonly getDepositBalanceQueryParameter: GetDepositBalanceQueryParameter,
  ) {
    super();
  }
}

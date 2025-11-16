import { BaseQuery } from '@Application/common/base.query';
import { UserId } from '@Application/common/dtos/user-id.dto';

type GetInProgressHOQueryParameter = UserId;

export class GetInProgressHOQuery extends BaseQuery {
  constructor(
    readonly getInProgressHOQueryParameter: GetInProgressHOQueryParameter,
  ) {
    super();
  }
}

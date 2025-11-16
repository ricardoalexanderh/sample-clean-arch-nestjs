import { BaseQuery } from '@Application/common/base.query';
import { UserId } from '@Application/common/dtos/user-id.dto';

type GetCompletedHOQueryParameter = UserId;

export class GetCompletedHOQuery extends BaseQuery {
  constructor(
    readonly getCompletedHOQueryParameter: GetCompletedHOQueryParameter,
  ) {
    super();
  }
}

import { BaseQuery } from '@Application/common/base.query';
import { UserId } from '@Application/common/dtos/user-id.dto';

type GetCompletedProQueryParameter = UserId;

export class GetCompletedProQuery extends BaseQuery {
  constructor(
    readonly getCompletedProQueryParameter: GetCompletedProQueryParameter,
  ) {
    super();
  }
}

import { BaseQuery } from '@Application/common/base.query';
import { UserId } from '@Application/common/dtos/user-id.dto';

type GetInProgressProQueryParameter = UserId;

export class GetInProgressProQuery extends BaseQuery {
  constructor(
    readonly getInProgressProQueryParameter: GetInProgressProQueryParameter,
  ) {
    super();
  }
}

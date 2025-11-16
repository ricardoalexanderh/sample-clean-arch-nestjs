import { BaseQuery } from '@Application/common/base.query';
import { UserId } from '@Application/common/dtos/user-id.dto';

type GetProjectListQueryParameter = UserId;

export class GetProjectListQuery extends BaseQuery {
  constructor(
    readonly getProjectListQueryParameter: GetProjectListQueryParameter,
  ) {
    super();
  }
}

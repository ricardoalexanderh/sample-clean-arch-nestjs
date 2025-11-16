import { BaseQuery } from '@Application/common/base.query';
import { ProjectId } from '@Application/common/dtos/project-id.dto';
import { UserId } from '@Application/common/dtos/user-id.dto';

type GetHistoryQueryParameter = UserId & ProjectId;

export class GetHistoryQuery extends BaseQuery {
  constructor(readonly getHistoryQueryParameter: GetHistoryQueryParameter) {
    super();
  }
}

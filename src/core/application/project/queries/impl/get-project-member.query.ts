import { BaseQuery } from '@Application/common/base.query';
import { ProjectId } from '@Application/common/dtos/project-id.dto';
import { UserId } from '@Application/common/dtos/user-id.dto';

type GetProjectMemberQueryParameter = UserId & ProjectId;

export class GetProjectMemberQuery extends BaseQuery {
  constructor(
    readonly getProjectMemberQueryParameter: GetProjectMemberQueryParameter,
  ) {
    super();
  }
}

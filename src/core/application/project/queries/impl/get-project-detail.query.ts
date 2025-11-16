import { BaseQuery } from '@Application/common/base.query';
import { ProjectId } from '@Application/common/dtos/project-id.dto';
import { UserId } from '@Application/common/dtos/user-id.dto';

type GetProjectDetailQueryParameter = ProjectId & UserId;

export class GetProjectDetailQuery extends BaseQuery {
  constructor(
    readonly getProjectDetailQueryParameter: GetProjectDetailQueryParameter,
  ) {
    super();
  }
}

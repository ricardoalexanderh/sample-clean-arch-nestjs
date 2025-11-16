import { BaseQuery } from '@Application/common/base.query';
import { ProjectId } from '@Application/common/dtos/project-id.dto';

type GetProjectSummaryQueryParameter = ProjectId;

export class GetProjectSummaryQuery extends BaseQuery {
  constructor(
    readonly getProjectSummaryQueryParameter: GetProjectSummaryQueryParameter,
  ) {
    super();
  }
}

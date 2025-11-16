import { BaseQuery } from '@Application/common/base.query';
import { ProjectId } from '@Application/common/dtos/project-id.dto';

type GetJobListQueryParameter = ProjectId;

export class GetJobListQuery extends BaseQuery {
  constructor(readonly getJobListQueryParameter: GetJobListQueryParameter) {
    super();
  }
}

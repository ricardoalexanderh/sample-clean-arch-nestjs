import { BaseQuery } from '@Application/common/base.query';
import { ProjectJobMessageId } from '@Application/common/dtos/project-job-message-id.dto';

type GetUpdateProgressStatusQueryParameter = ProjectJobMessageId;

export class GetUpdateProgressStatusQuery extends BaseQuery {
  constructor(
    readonly getUpdateProgressStatusQueryParameter: GetUpdateProgressStatusQueryParameter,
  ) {
    super();
  }
}

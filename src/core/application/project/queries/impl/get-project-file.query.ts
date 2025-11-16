import { BaseQuery } from '@Application/common/base.query';
import { ProjectDocumentId } from '@Application/common/dtos/project-document-id.dto';

type GetProjectFileQueryParameter = ProjectDocumentId;

export class GetProjectFileQuery extends BaseQuery {
  constructor(
    readonly getProjectFileQueryParameter: GetProjectFileQueryParameter,
  ) {
    super();
  }
}

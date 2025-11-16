import { BaseQuery } from '@Application/common/base.query';
import { ProjectDocumentId } from '@Application/common/dtos/project-document-id.dto';

type GetProjectAdditionalFileQueryParameter = ProjectDocumentId;

export class GetProjectAdditionalFileQuery extends BaseQuery {
  constructor(
    readonly getProjectAdditionalFileQueryParameter: GetProjectAdditionalFileQueryParameter,
  ) {
    super();
  }
}

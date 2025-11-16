import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { Type } from 'class-transformer';
import { ProjectId } from '@Application/common/dtos/project-id.dto';
import { IsAdditionalDocumentValid } from '@Application/project/dtos/validators/is-additional-document-valid.validator';

export class ProjectAdditionalDocumentId extends ProjectId {
  @IsNotEmpty()
  @IsNumeric()
  @Type(() => Number)
  @IsAdditionalDocumentValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  documentId: number;
}

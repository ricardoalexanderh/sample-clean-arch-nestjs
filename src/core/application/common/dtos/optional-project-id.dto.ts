import { IsProjectValid } from '@Application/project/dtos/validators/is-project-valid.validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { Type } from 'class-transformer';

export class OptionalProjectId {
  @IsNumeric()
  @Type(() => Number)
  @IsProjectValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  projectId?: number;
}

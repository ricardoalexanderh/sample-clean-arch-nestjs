import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { Type } from 'class-transformer';
import { ProjectId } from './project-id.dto';
import { IsMemberValid } from '@Application/project/dtos/validators/is-member-valid.validator';

export class ProjectMemberId extends ProjectId {
  @IsNotEmpty()
  @IsNumeric()
  @Type(() => Number)
  @IsMemberValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  memberId: number;
}

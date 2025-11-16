import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { Type } from 'class-transformer';
import { ProjectInvoiceStageId } from '@Application/common/dtos/project-invoice-stage-id.dto';
import { IsVaBankValid } from '@Application/master/dtos/validators/is-va-bank-valid.validator';

export class ProjectInvoiceStageVaBankId extends ProjectInvoiceStageId {
  @IsNotEmpty()
  @IsNumeric()
  @Type(() => Number)
  @IsVaBankValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  bankId: number;
}

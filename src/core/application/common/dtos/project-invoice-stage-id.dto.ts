import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { Type } from 'class-transformer';
import { ProjectInvoiceId } from '@Application/common/dtos/project-invoice-id.dto';
import { IsPaymentStageValid } from '@Application/project/dtos/validators/is-payment-stage-valid.validator';

export class ProjectInvoiceStageId extends ProjectInvoiceId {
  @IsNotEmpty()
  @IsNumeric()
  @Type(() => Number)
  @IsPaymentStageValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  stageId: number;
}

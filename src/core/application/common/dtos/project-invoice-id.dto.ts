import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { Type } from 'class-transformer';
import { ProjectId } from '@Application/common/dtos/project-id.dto';
import { IsInvoiceValid } from '@Application/project/dtos/validators/is-invoice-valid.validator';

export class ProjectInvoiceId extends ProjectId {
  @IsNotEmpty()
  @IsNumeric()
  @Type(() => Number)
  @IsInvoiceValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  invoiceId: number;
}

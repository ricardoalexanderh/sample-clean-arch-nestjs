import { AbstractDto } from '@Application/common/abstract.dto';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { IsVaBankValid } from '@Application/master/dtos/validators/is-va-bank-valid.validator';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { IsPositiveAmount } from '@Application/common/decorators/is-positive-amount.decorator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class GenerateVADto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsVaBankValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  bankId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  @IsPositiveAmount()
  amount: number;
}

import { AbstractDto } from '@Application/common/abstract.dto';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { IsNumeric } from '@Application/common/decorators/is-numeric.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsBankAccountValid } from '@Application/user/dtos/validators/is-bank-account-valid.validator';

export class WithdrawDepositDto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  requestedAmountAfterPPN: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumeric()
  @IsBankAccountValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  bankAccountId: number;

  @ApiProperty()
  @IsNotEmpty()
  password: string;
}

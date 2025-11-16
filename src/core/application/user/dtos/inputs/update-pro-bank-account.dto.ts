import { AbstractDto } from '@Application/common/abstract.dto';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsBankAccountAlreadyExists } from '@Application/user/dtos/validators/is-bank-account-exists.validator';
import { IsBankValid } from '@Application/master/dtos/validators/is-bank-valid.validator';
import { IsNumericString } from '@Application/common/decorators/is-numeric-string.decorator';
import { Transform } from 'class-transformer';

export class UpdateProBankAccountDto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsBankValid({
    message: i18nValidationMessage('application.validation.invalid_id'),
  })
  bankId: number;

  @ApiProperty()
  @IsNotEmpty()
  accountName: string;

  @ApiProperty()
  @IsNotEmpty()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.replace(/[\s\-\.]/g, '');
    }
    return value;
  })
  @IsNumericString()
  @IsBankAccountAlreadyExists(
    {
      message: i18nValidationMessage('application.validation.account_exists'),
    },
    true,
  )
  accountNumber: string;

  @ApiProperty()
  @IsNotEmpty()
  branchCity: string;

  @ApiProperty()
  @IsNotEmpty()
  isPrimary: boolean;
}

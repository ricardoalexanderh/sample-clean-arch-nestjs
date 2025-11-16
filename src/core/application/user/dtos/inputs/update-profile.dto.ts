import { AbstractDto } from '@Application/common/abstract.dto';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { IsMobilePhone } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsMobilePhoneAlreadyExists } from '@Application/user/dtos/validators/is-mobile-phone-exists.validator';
import { NormalizePhoneNumber } from '@Application/common/decorators/is-mobile-phone.decorator';

export class UpdateProfileDto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsMobilePhone()
  @IsMobilePhoneAlreadyExists(
    {
      message: i18nValidationMessage('application.validation.phone_exists'),
    },
    true,
  )
  @NormalizePhoneNumber()
  mobilePhone: string;

  @ApiProperty()
  //@IsNotEmpty()
  oldPassword: string;

  @ApiProperty()
  //@IsNotEmpty()
  newPassword: string;
}

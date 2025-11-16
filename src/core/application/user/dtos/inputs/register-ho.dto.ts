import { AbstractDto } from '@Application/common/abstract.dto';
import { IsEmail, NormalizeEmail } from '@Application/common/decorators/is-email.decorator';
import { IsMobilePhone, NormalizePhoneNumber } from '@Application/common/decorators/is-mobile-phone.decorator';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IsEmailAlreadyExists } from '@Application/user/dtos/validators/is-email-exists.validator';
import { IsMobilePhoneAlreadyExists } from '@Application/user/dtos/validators/is-mobile-phone-exists.validator';

export class RegisterHODto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsEmail()
  @IsEmailAlreadyExists({
    message: i18nValidationMessage('application.validation.email_exists'),
  })
  @NormalizeEmail()
  email: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsMobilePhone()
  @IsMobilePhoneAlreadyExists({
    message: i18nValidationMessage('application.validation.phone_exists'),
  })
  @NormalizePhoneNumber()
  mobilePhone: string;

  @ApiProperty()
  @IsNotEmpty()
  password: string;

  @ApiProperty()
  @IsNotEmpty()
  fcmToken: string;

  @ApiProperty()
  @IsNotEmpty()
  deviceType: string;
}

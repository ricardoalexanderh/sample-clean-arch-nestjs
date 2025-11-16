import { AbstractDto } from '@Application/common/abstract.dto';
import { IsEmail, NormalizeEmail } from '@Application/common/decorators/is-email.decorator';
import { IsMobilePhone, NormalizePhoneNumber } from '@Application/common/decorators/is-mobile-phone.decorator';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { ApiProperty } from '@nestjs/swagger';

export class TestFindOrCreateOwnerDto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  ownerName: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsEmail()
  @NormalizeEmail()
  ownerEmail: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsMobilePhone()
  @NormalizePhoneNumber()
  ownerMobilePhone: string;
}

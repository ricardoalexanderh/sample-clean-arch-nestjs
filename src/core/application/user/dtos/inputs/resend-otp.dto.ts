import { AbstractDto } from '@Application/common/abstract.dto';
import { IsMobilePhone, NormalizePhoneNumber } from '@Application/common/decorators/is-mobile-phone.decorator';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { ApiProperty } from '@nestjs/swagger';

export class ResendOtpDto extends AbstractDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsMobilePhone()
  @NormalizePhoneNumber()
  mobilePhone: string;

  @ApiProperty()
  @IsNotEmpty()
  name: string;
}

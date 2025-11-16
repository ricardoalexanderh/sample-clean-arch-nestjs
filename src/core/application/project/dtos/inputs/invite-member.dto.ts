import { AbstractDto } from '@Application/common/abstract.dto';
import { NormalizeEmail } from '@Application/common/decorators/is-email.decorator';
import { NormalizePhoneNumber } from '@Application/common/decorators/is-mobile-phone.decorator';
//import { IsEmail } from '@Application/common/decorators/is-email.decorator';
//import { IsMobilePhone } from '@Application/common/decorators/is-mobile-phone.decorator';
import { IsNotEmpty } from '@Application/common/decorators/is-not-empty.decorator';
import { ApiProperty } from '@nestjs/swagger';

export class InviteMemberDto extends AbstractDto {
  @ApiProperty()
  //@IsNotEmpty()
  //TODO: Enabled
  //@IsEmail()
  @NormalizeEmail()
  email: string;

  @ApiProperty()
  //@IsNotEmpty()
  //TODO: Enabled
  //@IsMobilePhone()
  @NormalizePhoneNumber()
  mobilePhone: string;

  @ApiProperty()
  @IsNotEmpty()
  approvalAccess: boolean;
}

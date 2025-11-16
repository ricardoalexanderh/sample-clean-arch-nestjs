import { AbstractDto } from '@Application/common/abstract.dto';
import { ProfileType } from '@Domain/common/enums/profile-type.enum';
import { Expose } from 'class-transformer';

export class LoginApiResponseDto extends AbstractDto {
  @Expose({ name: 'login_user_id' })
  arsitagUserId: number;

  @Expose({ name: 'login_profile_id' })
  arsitagProfileId: number;

  @Expose({ name: 'login_email' })
  email: string;

  @Expose({ name: 'phone_mobile' })
  mobilePhone: string;

  @Expose({ name: 'login_profile_name' })
  name: string;

  @Expose({ name: 'profile_type' })
  profileType: ProfileType;
}

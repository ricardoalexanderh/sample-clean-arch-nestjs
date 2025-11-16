import { AbstractDto } from '@Application/common/abstract.dto';
import { ProfileType } from '@Domain/common/enums/profile-type.enum';
import { Expose, Transform } from 'class-transformer';

export class RegisterApiResponseDto extends AbstractDto {
  @Expose({ name: 'user_id' })
  arsitagUserId: number;

  @Expose({ name: 'profile_id' })
  arsitagProfileId: number;

  @Expose()
  @Transform(({ obj }) => {
    return 'profile_data' in obj && obj.profile_data
      ? obj.profile_data.email
      : '';
  })
  email: string;

  @Expose()
  @Transform(({ obj }) => {
    return 'profile_data' in obj && obj.profile_data
      ? obj.profile_data.phone_mobile
      : '';
  })
  mobilePhone: string;

  @Expose()
  @Transform(({ obj }) => {
    return 'profile_data' in obj && obj.profile_data
      ? obj.profile_data.name
      : '';
  })
  name: string;

  @Expose()
  @Transform(({ obj }) => {
    return 'profile_data' in obj && obj.profile_data
      ? obj.profile_data.profile_type
      : '';
  })
  profileType: ProfileType;
}

import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose, Transform } from 'class-transformer';

export class ProjectMemberDto extends AbstractDto {
  @Expose({ name: 'id' })
  memberId: number;

  @Transform(({ obj }) => {
    return 'user' in obj && obj.user && obj.user.name ? obj.user.name : '';
  })
  @Expose()
  name: string;

  @Transform(({ obj }) => {
    return 'user' in obj && obj.user && obj.user.mobilePhone
      ? obj.user.mobilePhone
      : obj.user.email
      ? obj.user.email
      : '';
  })
  @Expose()
  emailOrMobilePhone: string;

  @Expose({ name: 'isApprove' })
  isConfirmed: boolean;

  @Expose()
  approvalAccess: boolean;
}

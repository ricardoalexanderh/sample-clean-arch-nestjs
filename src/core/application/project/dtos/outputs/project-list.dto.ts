import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose, Transform, Type } from 'class-transformer';
import { JobListDto } from './job-list.dto';

export class ProjectListDto extends AbstractDto {
  @Expose({ name: 'id' })
  projectId: number;

  @Expose()
  projectName: string;

  @Expose({ name: 'ownerId' })
  ownerUserId: number;

  @Transform(({ obj }) => {
    return 'userOwner' in obj && obj.userOwner ? obj.userOwner.name : '';
  })
  @Expose()
  ownerName: string;

  @Transform(({ obj }) => {
    return 'userOwner' in obj && obj.userOwner ? obj.userOwner.email : '';
  })
  @Expose()
  ownerEmail: string;

  @Transform(({ obj }) => {
    return 'userOwner' in obj && obj.userOwner ? obj.userOwner.mobilePhone : '';
  })
  @Expose()
  ownerMobilePhone: string;

  @Expose({ name: 'proId' })
  proUserId: number;

  @Transform(({ obj }) => {
    return 'userPro' in obj && obj.userPro ? obj.userPro.name : '';
  })
  @Expose()
  proName: string;

  @Transform(({ obj }) => {
    return 'member' in obj && obj.member && obj.member.length > 0
      ? obj.member[0].approvalAccess
      : false;
  })
  @Expose()
  approvalAccess: boolean;

  @Type(() => JobListDto)
  @Expose({ name: 'job' })
  jobs: JobListDto[];
}

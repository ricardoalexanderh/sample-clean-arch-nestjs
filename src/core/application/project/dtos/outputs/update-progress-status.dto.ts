import { AbstractDto } from '@Application/common/abstract.dto';
import { JobCompletionStatus } from '@Domain/common/enums/job-completion-status.enum';
import { Expose, Transform } from 'class-transformer';

export class UpdateProgressStatusDto extends AbstractDto {
  @Transform(({ obj }) => {
    return obj.jobCompletionStatusId === JobCompletionStatus.Disetujui
      ? true
      : false;
  })
  @Expose()
  isApproved: boolean;

  @Transform(({ obj }) => {
    return !obj.isActive;
  })
  @Expose()
  isCancelled: boolean;
}

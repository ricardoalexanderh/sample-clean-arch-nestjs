import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose, Transform, Type } from 'class-transformer';

export class JobListDto extends AbstractDto {
  @Expose()
  id: number;

  @Expose()
  jobNumber: number;

  @Expose({ name: 'jobName' })
  name: string;

  @Expose({ name: 'jobDescription' })
  description: string;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.amount) + Number.parseFloat(obj.ppnAmount);
  })
  @Expose({ name: 'amountDecimal' })
  amount: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.progress);
  })
  @Expose({ name: 'progressDecimal' })
  progressPercentage: number;

  @Expose({ name: 'jobStatusId' })
  currentStatusId: number;

  @Transform(({ obj }) => {
    return 'jobStatus' in obj && obj.jobStatus ? obj.jobStatus.statusName : '';
  })
  @Expose()
  currentStatusName: string;

  @Type(() => String)
  @Expose()
  chatRoomId: string;

  @Expose()
  isApprovalOutstanding: boolean;

  @Transform(({ obj }) => {
    return 'jobCompletion' in obj &&
      obj.jobCompletion.length > 0 &&
      obj.jobCompletion[0]
      ? obj.jobCompletion[0].messageId
      : null;
  })
  @Expose()
  approvalMessageId: number;

  @Transform(({ obj }) => {
    return 'jobCompletion' in obj &&
      obj.jobCompletion &&
      obj.jobCompletion.length > 0 &&
      obj.jobCompletion[0]
      ? Number.parseFloat(obj.jobCompletion[0].progress)
      : 0.0; //+(0.0).toFixed(2);
  })
  @Expose({ name: 'approvalProgressPercentageDecimal' })
  approvalProgressPercentage: number;

  @Transform(({ obj }) => {
    return 'jobCompletion' in obj &&
      obj.jobCompletion &&
      obj.jobCompletion.length > 0 &&
      obj.jobCompletion[0]
      ? Number.parseFloat(
          (
            (Number.parseFloat(obj.jobCompletion[0].progress) *
              (Number.parseFloat(obj.amount) +
                Number.parseFloat(obj.ppnAmount))) /
            100
          ).toFixed(0),
        )
      : 0; //+(0.0).toFixed(2);
  })
  @Expose({ name: 'approvalProgressAmountDecimal' })
  approvalProgressAmount: number;
}

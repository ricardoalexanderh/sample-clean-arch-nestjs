import { AbstractDto } from '@Application/common/abstract.dto';
import { Default } from '@Application/common/decorators/default.decorator';
import { InvoiceStatus } from '@Domain/common/enums/invoice-status.enum';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { Expose, Transform, Type } from 'class-transformer';
import * as moment from 'moment';
import { AdditionalRevisionDto } from '@Application/project/dtos/outputs/additional-revision.dto';
import { ChatRoomListDto } from './chat-room-list.dto';
import { Logger } from '@nestjs/common';

class PaymentStage {
  @Expose()
  id: number;

  @Expose({ name: 'stageNumber' })
  number: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.amount);
  })
  @Expose({ name: 'amountDecimal' })
  amount: number;

  @Expose({ name: 'paymentStageStatusId' })
  currentStatusId: number;

  @Transform(({ obj }) => {
    return 'invoiceStatus' in obj && obj.invoiceStatus
      ? obj.invoiceStatus.statusName
      : '';
  })
  @Expose()
  currentStatusName: string;
}

class UpdateProgress {
  @Transform(({ obj }) => {
    return 'jobCompletion' in obj &&
      obj.jobCompletion &&
      obj.jobCompletion.length > 0
      ? obj.jobCompletion[0].id
      : 0;
  })
  @Expose({ name: 'jobCompletionId' })
  id: number;

  @Expose({ name: 'id' })
  jobId: number;

  @Type(() => String)
  @Expose()
  chatRoomId: string;

  @Expose()
  jobNumber: number;

  @Expose()
  jobName: string;

  @Transform(({ obj }) => {
    return 'jobCompletion' in obj &&
      obj.jobCompletion &&
      obj.jobCompletion.length > 0
      ? obj.jobCompletion[0].messageId
      : '';
  })
  @Expose()
  messageId: string;

  @Transform(({ obj }) => {
    return 'jobCompletion' in obj &&
      obj.jobCompletion &&
      obj.jobCompletion.length > 0
      ? Number.parseFloat(obj.jobCompletion[0].progress)
      : 0.0;
  })
  @Expose({ name: 'approvalProgressPercentageDecimal' })
  approvalProgressPercentage: number;

  @Transform(({ obj }) => {
    return 'jobCompletion' in obj &&
      obj.jobCompletion &&
      obj.jobCompletion.length > 0 &&
      obj.jobCompletion[0].job
      ? Number.parseFloat(obj.jobCompletion[0].job.progress)
      : 0.0;
  })
  @Expose({ name: 'currentProgressPercentageDecimal' })
  currentProgressPercentage: number;

  @Transform(({ obj }) => {
    /*return 'jobCompletion' in obj &&
      obj.jobCompletion &&
      obj.jobCompletion.length > 0
      ? (obj.jobCompletion[0].progress * (obj.amount + obj.ppnAmount)) / 100
      : 0;*/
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
  @Expose({ name: 'progressAmountDecimal' })
  progressAmount: number;

  @Transform(({ obj }) => {
    return 'jobCompletion' in obj &&
      obj.jobCompletion &&
      obj.jobCompletion.length > 0
      ? obj.jobCompletion[0].jobCompletionStatusId
      : 0;
  })
  @Expose()
  currentStatusId: number;

  @Transform(({ obj }) => {
    return 'jobCompletion' in obj &&
      obj.jobCompletion &&
      obj.jobCompletion.length > 0 &&
      obj.jobCompletion[0].jobCompletionStatus
      ? obj.jobCompletion[0].jobCompletionStatus.statusName
      : '';
  })
  @Expose()
  currentStatusName: string;
}

class Invoice {
  @Expose()
  id: number;

  @Transform(({ obj }) => {
    return `Invoice ${obj.termNumber}`;
  })
  @Expose()
  name: string;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.amount);
  })
  @Expose({ name: 'amountDecimal' })
  amount: number;

  @Expose({ name: 'invoiceStatusId' })
  currentStatusId: number;

  @Transform(({ obj }) => {
    return 'invoiceStatus' in obj && obj.invoiceStatus
      ? obj.invoiceStatus.statusName
      : '';
  })
  @Expose()
  currentStatusName: string;

  @Transform(({ obj }) => {
    if (
      obj.termNumber > 1 &&
      obj.invoiceStatusId === InvoiceStatus.Terbayar &&
      obj.rating === null
    ) {
      return true;
    } else {
      return false;
    }
  })
  @Expose()
  isNeedRating: boolean;

  @Type(() => PaymentStage)
  @Expose({ name: 'paymentStage' })
  paymentStages?: PaymentStage[];
}

export class HOOverviewDto extends AbstractDto {
  @Expose({ name: 'id' })
  projectId: number;

  @Expose()
  projectName: string;

  @Expose({ name: 'ownerId' })
  ownerUserId: number;

  @Expose({ name: 'proId' })
  proUserId: number;

  @Transform(({ obj }) => {
    return 'userPro' in obj && obj.userPro ? obj.userPro.name : '';
  })
  @Expose()
  proName: string;

  @Expose({ name: 'projectStatusId' })
  currentStatusId: number;

  @Transform(({ obj }) => {
    return 'projectStatus' in obj && obj.projectStatus
      ? obj.projectStatus.statusName
      : '';
  })
  @Expose()
  currentStatusName: string;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.progress);
  })
  @Expose({ name: 'progressDecimal' })
  progressPercentage: number;

  @Transform(({ obj }) => {
    if (obj.spkApprovedDate) {
      const spkApprovedDate = moment(obj.spkApprovedDate);
      const todayDate = moment();
      return todayDate.diff(spkApprovedDate, 'days');
    } else {
      return 0;
    }
  })
  @Expose()
  runningDurationInDays: number;

  @Expose()
  @Transform(({ obj }) => {
    let isWaitingForPayment = false;
    if ('invoice' in obj && obj.invoice) {
      obj.invoice.forEach((value) => {
        if (value.invoiceStatusId === InvoiceStatus.MenungguPembayaran) {
          isWaitingForPayment = true;
        }
      });
    }
    return isWaitingForPayment;
  })
  isWaitingForPayment: boolean;

  @Transform(({ obj }) => {
    if (
      obj.spkApprovedDate &&
      obj.projectStatusId === ProjectStatus.ProyekSelesai &&
      !obj.rating
    ) {
      return true;
    } else {
      return false;
    }
  })
  @Expose()
  isNeedRating: boolean;

  @Expose()
  @Default(0)
  rating: number;

  @Expose()
  @Default('')
  ratingTag: string;

  @Expose()
  @Default('')
  ratingComments: string;

  @Transform(({ obj }) => {
    //TODO: Code duplication
    if (
      obj.projectStatusId === ProjectStatus.Retensi &&
      obj.retentionStartDate
    ) {
      const msInDay = 24 * 60 * 60 * 1000;
      const retentionEndDate = moment
        .utc(obj.retentionStartDate)
        .add(7, 'hours')
        .startOf('day')
        .add(obj.retentionDurationInMonths, 'months')
        .toDate();
      const todayDate = moment.utc().add(7, 'hours').startOf('day').toDate();
      let duration = Math.round(
        Math.abs(Number(todayDate) - Number(retentionEndDate)) / msInDay,
      );

      if (duration < 0) {
        duration = 0;
      }

      return duration;
    } else {
      return null;
    }
  })
  @Expose()
  retentionDays?: number;

  @Expose()
  @Default('')
  stopReason: string;

  @Transform(({ obj }) => {
    if (
      obj.projectStatusId !== ProjectStatus.ProyekSelesai &&
      obj.isStopRequested
    ) {
      return true;
    } else {
      return false;
    }
  })
  @Expose()
  showProjectStopInfo: boolean;

  @Transform(({ obj }) => {
    return 'member' in obj && obj.member && obj.member.length > 0
      ? obj.member[0].approvalAccess
      : false;
  })
  @Expose()
  approvalAccess: boolean;

  @Type(() => Invoice)
  @Expose({ name: 'invoice' })
  invoices?: Invoice[];

  @Type(() => UpdateProgress)
  @Expose({ name: 'outstandingApprovalJob' })
  updateProgress?: UpdateProgress[];

  @Type(() => AdditionalRevisionDto)
  @Expose()
  @Default(null)
  additionalRevision?: AdditionalRevisionDto;

  @Type(() => ChatRoomListDto)
  @Expose({ name: 'job' })
  chatRooms: ChatRoomListDto[];
}

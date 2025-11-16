import { AbstractDto } from '@Application/common/abstract.dto';
import { Default } from '@Application/common/decorators/default.decorator';
import { ProjectStatus } from '@Domain/common/enums/project-status.enum';
import { Expose, Transform, Type } from 'class-transformer';
import * as moment from 'moment';
import { AdditionalRevisionDto } from '@Application/project/dtos/outputs/additional-revision.dto';
import { ChatRoomListDto } from './chat-room-list.dto';

export class ProOverviewDto extends AbstractDto {
  @Expose({ name: 'id' })
  projectId: number;

  @Expose()
  projectName: string;

  @Expose({ name: 'ownerId' })
  ownerUserId: number;

  @Expose({ name: 'proId' })
  proUserId: number;

  @Transform(({ obj }) => {
    return 'userOwner' in obj && obj.userOwner ? obj.userOwner.name : '';
  })
  @Expose()
  ownerName: string;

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

  @Type(() => AdditionalRevisionDto)
  @Expose()
  @Default(null)
  additionalRevision: AdditionalRevisionDto;

  @Type(() => ChatRoomListDto)
  @Expose({ name: 'job' })
  chatRooms: ChatRoomListDto[];
}

import { AbstractDto } from '@Application/common/abstract.dto';
import { Expose, Transform, Type } from 'class-transformer';
import { InvoiceDto } from '@Application/project/dtos/outputs/invoice.dto';
import { JobListDto } from './job-list.dto';
import { ProjectRevisionStatus } from '@Domain/common/enums/project-revision-status.enum';

class Document {
  @Expose()
  id: number;

  @Expose()
  fileName: string;
}

export class ProjectDetailDto extends AbstractDto {
  @Expose({ name: 'id' })
  projectId: number;

  @Expose()
  projectName: string;

  @Expose()
  projectPurposeId: number;

  @Transform(({ obj }) => {
    return 'projectPurpose' in obj && obj.projectPurpose
      ? obj.projectPurpose.name
      : '';
  })
  @Expose()
  projectPurposeName: string;

  @Expose()
  projectTypeId: number;

  @Transform(({ obj }) => {
    return 'projectType' in obj && obj.projectType ? obj.projectType.name : '';
  })
  @Expose()
  projectTypeName: string;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.buildingArea);
  })
  @Expose({ name: 'buildingAreaDecimal' })
  buildingArea: number;

  @Expose({ name: 'location' })
  locationAddress: string;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.locationLat);
  })
  @Expose({ name: 'locationLatDecimal' })
  locationLat: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.locationLong);
  })
  @Expose({ name: 'locationLongDecimal' })
  locationLong: number;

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
    return Number.parseFloat(obj.pphPercentage);
  })
  @Expose({ name: 'pphPercentageDecimal' })
  pphPercentage: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.ppnPercentage);
  })
  @Expose({ name: 'ppnPercentageDecimal' })
  ppnPercentage: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.retentionPercentage);
  })
  @Expose({ name: 'retentionPercentageDecimal' })
  retentionPercentage: number;

  @Expose()
  retentionDurationInMonths: number;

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
    return (
      Number.parseFloat(obj.totalAmount) + Number.parseFloat(obj.ppnAmount)
    );
  })
  @Expose({ name: 'totalAmountDecimal' })
  amount: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.progress);
  })
  @Expose({ name: 'progressDecimal' })
  progressPercentage: number;

  /*@Transform(({ obj }) => {
    return Number.parseFloat(
      (
        (Number.parseFloat(obj.progress) *
          (Number.parseFloat(obj.totalAmount) +
            Number.parseFloat(obj.ppnAmount))) /
        100
      ).toFixed(0),
    );
  })*/
  @Transform(({ obj }) => {
    return Number.parseFloat(obj.progressAmount);
  })
  @Expose({ name: 'progressAmountDecimal' })
  progressAmount: number;

  @Transform(({ obj }) => {
    return (
      Number.parseFloat(obj.totalAmount) +
      Number.parseFloat(obj.ppnAmount) -
      Number.parseFloat(
        (
          (Number.parseFloat(obj.progress) *
            (Number.parseFloat(obj.totalAmount) +
              Number.parseFloat(obj.ppnAmount))) /
          100
        ).toFixed(0),
      )
    );
  })
  @Expose({ name: 'balance' })
  balance: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.proDepositAmount);
  })
  @Expose({ name: 'proDepositAmountDecimal' })
  proDepositAmount: number;

  @Transform(({ obj }) => {
    return 'member' in obj && obj.member && obj.member.length > 0
      ? obj.member[0].approvalAccess
      : false;
  })
  @Expose()
  approvalAccess: boolean;

  @Transform(({ obj }) => {
    return obj.projectAddRevisionStatusId ===
      ProjectRevisionStatus.MenungguReview ||
      obj.projectAddRevisionStatusId === ProjectRevisionStatus.Revisi ||
      obj.projectReduceRevisionStatusId ===
        ProjectRevisionStatus.MenungguReview ||
      obj.projectReduceRevisionStatusId === ProjectRevisionStatus.Revisi
      ? true
      : false;
  })
  @Expose()
  isInRevision: boolean;

  @Type(() => JobListDto)
  @Expose({ name: 'job' })
  jobs: JobListDto[];

  @Type(() => InvoiceDto)
  @Expose({ name: 'invoice' })
  invoices: InvoiceDto[];

  @Type(() => Document)
  @Expose({ name: 'projectFile' })
  documents: Document[];
}

import { AbstractDto } from '@Application/common/abstract.dto';
import { Default } from '@Application/common/decorators/default.decorator';
import { Expose, Transform, Type } from 'class-transformer';

class Job {
  @Expose()
  id: number;

  @Expose()
  jobNumber: number;

  @Expose({ name: 'jobName' })
  name: string;

  @Expose({ name: 'jobDescription' })
  description: string;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.amount);
  })
  @Expose({ name: 'amountDecimal' })
  amount: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.ppnAmount);
  })
  @Expose({ name: 'ppnAmountDecimal' })
  ppnAmount: number;
}

class VirtualAccount {
  @Expose()
  id: number;

  @Expose()
  bankId: number;

  @Transform(({ obj }) => {
    return 'vaBank' in obj && obj.vaBank ? obj.vaBank.name : '';
  })
  @Expose()
  bankName: string;

  @Expose()
  vaNumber: string;
}

class PaymentTerm {
  @Expose()
  id: number;

  @Expose()
  termNumber: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.amount);
  })
  @Expose({ name: 'amountDecimal' })
  amount: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.ppnAmount);
  })
  @Expose({ name: 'ppnAmountDecimal' })
  ppnAmount: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.pphAmount);
  })
  @Expose({ name: 'pphAmountDecimal' })
  pphAmount: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.amountAfterTax);
  })
  @Expose({ name: 'amountAfterTaxDecimal' })
  amountAfterTax: number;

  @Type(() => VirtualAccount)
  @Transform(({ obj }) => {
    return 'paymentStage' in obj &&
      obj.paymentStage &&
      obj.paymentStage.length > 0 &&
      'paymentStageVa' in obj.paymentStage[0] &&
      obj.paymentStage[0].paymentStageVa &&
      obj.paymentStage[0].paymentStageVa.length > 0
      ? obj.paymentStage[0].paymentStageVa.map((value) => {
          let virtualAccount = new VirtualAccount();
          virtualAccount = {
            id: value.id,
            bankId: value.vaBankId,
            bankName:
              'vaBank' in value && value.vaBank ? value.vaBank.name : '',
            vaNumber: value.vaNumber,
          };
          return virtualAccount;
        })
      : [];
  })
  @Expose({ name: 'paymentStageVa' })
  virtualAccounts: VirtualAccount[];
}

class Document {
  @Expose()
  id: number;

  @Expose()
  fileName: string;
}

export class ProjectSummaryDto extends AbstractDto {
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
    return Number.parseFloat(obj.totalAmount);
  })
  @Expose({ name: 'totalAmountDecimal' })
  totalAmount: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.ppnAmount);
  })
  @Expose({ name: 'ppnAmountDecimal' })
  ppnAmount: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.pphAmount);
  })
  @Expose({ name: 'pphAmountDecimal' })
  pphAmount: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.totalAmountAfterTax);
  })
  @Expose({ name: 'totalAmountAfterTaxDecimal' })
  totalAmountAfterTax: number;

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

  @Expose()
  @Default('')
  reviewComments: string;

  @Type(() => Job)
  @Expose({ name: 'job' })
  jobs: Job[];

  @Type(() => PaymentTerm)
  @Expose({ name: 'invoice' })
  paymentTerms: PaymentTerm[];

  @Type(() => Document)
  @Expose({ name: 'projectFile' })
  documents: Document[];
}

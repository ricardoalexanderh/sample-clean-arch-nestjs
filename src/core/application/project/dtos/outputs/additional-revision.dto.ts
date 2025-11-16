import { AbstractDto } from '@Application/common/abstract.dto';
import { Default } from '@Application/common/decorators/default.decorator';
import { Expose, Transform, Type } from 'class-transformer';

class AdditionalJob {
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

class AdditionalVirtualAccount {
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

class AdditionalPaymentTerm {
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

  @Type(() => AdditionalVirtualAccount)
  @Transform(({ obj }) => {
    return 'additionalPaymentStage' in obj &&
      obj.additionalPaymentStage &&
      obj.additionalPaymentStage.length > 0 &&
      'additionalPaymentStageVa' in obj.additionalPaymentStage[0] &&
      obj.additionalPaymentStage[0].additionalPaymentStageVa &&
      obj.additionalPaymentStage[0].additionalPaymentStageVa.length > 0
      ? obj.additionalPaymentStage[0].additionalPaymentStageVa.map((value) => {
          let virtualAccount = new AdditionalVirtualAccount();
          virtualAccount = {
            bankId: value.vaBankId,
            bankName:
              'vaBank' in value && value.vaBank ? value.vaBank.name : '',
            vaNumber: value.vaNumber,
          };
          return virtualAccount;
        })
      : [];
  })
  @Expose({ name: 'additionalPaymentStageVa' })
  virtualAccounts: AdditionalVirtualAccount[];
}

class AdditionalDocument {
  @Expose()
  id: number;

  @Expose()
  fileName: string;
}

export class AdditionalRevisionDto extends AbstractDto {
  @Expose()
  @Default('Pekerjaan Tambahan')
  description: string;

  @Expose({ name: 'projectAddRevisionStatusId' })
  currentStatusId: number;

  @Transform(({ obj }) => {
    return 'projectAddRevisionStatus' in obj && obj.projectAddRevisionStatus
      ? obj.projectAddRevisionStatus.statusName
      : '';
  })
  @Expose()
  currentStatusName: string;

  @Transform(({ obj }) => {
    return 'additionalJob' in obj &&
      obj.additionalJob &&
      obj.additionalJob.length > 0
      ? obj.additionalJob.reduce((accumulator, object) => {
          return accumulator + Number.parseFloat(object.amount);
        }, 0)
      : 0;
  })
  @Expose({ name: 'totalAmountDecimal' })
  totalAmount: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.ppnPercentage);
  })
  @Expose({ name: 'ppnPercentageDecimal' })
  ppnPercentage: number;

  @Transform(({ obj }) => {
    return 'additionalJob' in obj &&
      obj.additionalJob &&
      obj.additionalJob.length > 0
      ? obj.additionalJob.reduce((accumulator, object) => {
          return accumulator + Number.parseFloat(object.ppnAmount);
        }, 0)
      : 0;
  })
  @Expose({ name: 'totalPpnAmountDecimal' })
  totalPpnAmount: number;

  @Transform(({ obj }) => {
    return Number.parseFloat(obj.pphPercentage);
  })
  @Expose({ name: 'pphPercentageDecimal' })
  pphPercentage: number;

  @Transform(({ obj }) => {
    return 'additionalJob' in obj &&
      obj.additionalJob &&
      obj.additionalJob.length > 0
      ? obj.additionalJob.reduce((accumulator, object) => {
          return (
            accumulator +
            Number.parseFloat(
              (
                (Number.parseFloat(obj.pphPercentage) *
                  Number.parseFloat(object.amount)) /
                100
              ).toFixed(0),
            )
          );
        }, 0)
      : 0;
  })
  @Expose({ name: 'totalPphAmountDecimal' })
  totalPphAmount: number;

  @Transform(({ obj }) => {
    return 'additionalJob' in obj &&
      obj.additionalJob &&
      obj.additionalJob.length > 0
      ? obj.additionalJob.reduce((accumulator, object) => {
          return accumulator + Number.parseFloat(object.amount);
        }, 0) +
          obj.additionalJob.reduce((accumulator, object) => {
            return accumulator + Number.parseFloat(object.ppnAmount);
          }, 0) -
          obj.additionalJob.reduce((accumulator, object) => {
            return (
              accumulator +
              Number.parseFloat(
                (
                  (Number.parseFloat(obj.pphPercentage) *
                    Number.parseFloat(object.amount)) /
                  100
                ).toFixed(0),
              )
            );
          }, 0)
      : 0;
  })
  @Expose({ name: 'totalAmountAfterTaxDecimal' })
  totalAmountAfterTax: number;

  @Expose()
  @Default('')
  reviewComments: string;

  @Expose()
  @Default('')
  revisionNotes: string;

  @Type(() => AdditionalJob)
  @Expose({ name: 'additionalJob' })
  jobs: AdditionalJob[];

  @Type(() => AdditionalPaymentTerm)
  @Expose({ name: 'additionalInvoice' })
  paymentTerms: AdditionalPaymentTerm[];

  @Type(() => AdditionalDocument)
  @Expose({ name: 'additionalProjectFile' })
  additionalDocuments: AdditionalDocument[];
}

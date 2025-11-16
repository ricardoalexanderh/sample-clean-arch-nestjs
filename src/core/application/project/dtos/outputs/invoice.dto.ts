import { AbstractDto } from '@Application/common/abstract.dto';
import { Default } from '@Application/common/decorators/default.decorator';
import { InvoiceStatus } from '@Domain/common/enums/invoice-status.enum';
import { Expose, Transform, Type } from 'class-transformer';
import * as moment from 'moment';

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

  @Transform(({ obj }) => {
    //TODO: Get format from enum/settings/config
    return obj.paymentDate
      ? moment(obj.paymentDate).format('YYYY-MM-DD')
      : null;
  })
  @Expose({ name: 'paymentDateDate' })
  paymentDate?: string;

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

export class InvoiceDto extends AbstractDto {
  @Expose()
  id: number;

  @Expose()
  invoiceNumber: number;

  @Transform(({ obj }) => {
    //TODO: Get format from enum/settings/config
    return obj.invoiceDate
      ? moment(obj.invoiceDate).format('YYYY-MM-DD')
      : null;
  })
  @Expose({ name: 'invoiceDateDate' })
  invoiceDate?: string;

  @Transform(({ obj }) => {
    return obj.id;
  })
  @Expose({ name: 'paymentTermId' })
  paymentTermId: number;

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

  @Transform(({ obj }) => {
    //TODO: Get format from enum/settings/config
    return obj.finalPaymentDate
      ? moment(obj.finalPaymentDate).format('YYYY-MM-DD')
      : null;
  })
  @Expose({ name: 'finalPaymentDateDate' })
  finalPaymentDate?: string;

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

  @Expose()
  @Default(0)
  rating: number;

  @Expose()
  authToken: string;

  @Type(() => PaymentStage)
  @Expose({ name: 'paymentStage' })
  paymentStages: PaymentStage[];
}

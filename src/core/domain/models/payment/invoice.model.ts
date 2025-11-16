import { AbstractModel } from '@Domain/common/abstract.model';
import {
  InvoiceEntity,
  PaymentStageEntity,
  ProjectEntity,
} from '@prisma/client';
import { InvoiceSentEvent } from '@Domain/events/payment/invoice-sent.event';
import { InvoicePaidEvent } from '@Domain/events/payment/invoice-paid.event';
import { InvoiceFullyPaidEvent } from '@Domain/events/payment/invoice-fully-paid.event';

export type InvoiceAggregateRoot = InvoiceEntity & {
  paymentStage?: PaymentStageEntity[];
  project?: ProjectEntity;
};

export type PaymentStageAggregateRoot = PaymentStageEntity & {
  invoice?: InvoiceEntity & {
    project?: ProjectEntity;
  };
};

export class Invoice extends AbstractModel {
  constructor(readonly invoiceEntity: InvoiceAggregateRoot) {
    super();
  }

  onSentOrWaitingForPayment() {
    this.apply(new InvoiceSentEvent(this.invoiceEntity));
  }

  onPaid(paymentStageEntity: PaymentStageAggregateRoot) {
    this.apply(new InvoicePaidEvent(paymentStageEntity));
  }

  onFullyPaid() {
    this.apply(new InvoiceFullyPaidEvent(this.invoiceEntity));
  }
}

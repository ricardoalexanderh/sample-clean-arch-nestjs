import { BaseDomainEvent } from '@Domain/common/base-domain.event';
import { PaymentStageAggregateRoot } from '@Domain/models/payment/invoice.model';

export class InvoicePaidEvent extends BaseDomainEvent {
  constructor(readonly paymentStageEntity: PaymentStageAggregateRoot) {
    super();
  }
}

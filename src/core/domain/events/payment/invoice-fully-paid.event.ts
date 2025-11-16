import { BaseDomainEvent } from '@Domain/common/base-domain.event';
import { InvoiceAggregateRoot } from '@Domain/models/payment/invoice.model';

export class InvoiceFullyPaidEvent extends BaseDomainEvent {
  constructor(readonly invoiceEntity: InvoiceAggregateRoot) {
    super();
  }
}

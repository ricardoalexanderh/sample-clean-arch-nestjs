import { BaseDomainEvent } from '@Domain/common/base-domain.event';
import { InvoiceAggregateRoot } from '@Domain/models/payment/invoice.model';

export class InvoiceSentEvent extends BaseDomainEvent {
  constructor(readonly invoiceEntity: InvoiceAggregateRoot) {
    super();
  }
}

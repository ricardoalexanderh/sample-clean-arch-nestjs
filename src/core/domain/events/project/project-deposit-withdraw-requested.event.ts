import { BaseDomainEvent } from '@Domain/common/base-domain.event';
import { PaymentRequestAggregateRoot } from '@Domain/models/project/payment-request.model';

export class ProjectDepositWithdrawRequestedEvent extends BaseDomainEvent {
  constructor(readonly paymentRequestEntity: PaymentRequestAggregateRoot) {
    super();
  }
}

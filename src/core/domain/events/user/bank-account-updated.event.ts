import { BaseDomainEvent } from '@Domain/common/base-domain.event';
import { BankAccountAggregateRoot } from '@Domain/models/user/user.model';

export class BankAccountUpdatedEvent extends BaseDomainEvent {
  constructor(readonly bankAccount: BankAccountAggregateRoot) {
    super();
  }
}

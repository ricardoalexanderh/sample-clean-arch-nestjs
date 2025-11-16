import { BaseDomainEvent } from '@Domain/common/base-domain.event';
import { UserAggregateRoot } from '@Domain/models/user/user.model';

export class UserLoggedInEvent extends BaseDomainEvent {
  constructor(readonly userEntity: UserAggregateRoot) {
    super();
  }
}

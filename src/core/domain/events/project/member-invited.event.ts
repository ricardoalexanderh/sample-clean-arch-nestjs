import { BaseDomainEvent } from '@Domain/common/base-domain.event';
import {
  MemberAggregateRoot,
  ProjectAggregateRoot,
} from '@Domain/models/project/project.model';

export class MemberInvitedEvent extends BaseDomainEvent {
  constructor(
    readonly projectEntity: ProjectAggregateRoot,
    readonly memberEntity: MemberAggregateRoot,
    readonly inviterName: string,
  ) {
    super();
  }
}

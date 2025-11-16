import { BaseDomainEvent } from '@Domain/common/base-domain.event';
import { ProjectAggregateRoot } from '@Domain/models/project/project.model';

export class ProjectAdditionalRejectedEvent extends BaseDomainEvent {
  constructor(readonly projectEntity: ProjectAggregateRoot) {
    super();
  }
}

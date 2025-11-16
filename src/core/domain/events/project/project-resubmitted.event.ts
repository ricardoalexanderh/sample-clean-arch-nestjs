import { BaseDomainEvent } from '@Domain/common/base-domain.event';
import { ProjectAggregateRoot } from '@Domain/models/project/project.model';

export class ProjectResubmittedEvent extends BaseDomainEvent {
  constructor(readonly projectEntity: ProjectAggregateRoot) {
    super();
  }
}

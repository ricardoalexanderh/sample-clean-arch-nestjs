import { BaseDomainEvent } from '@Domain/common/base-domain.event';
import {
  JobCompletionAggregateRoot,
  ProjectAggregateRoot,
} from '@Domain/models/project/project.model';

export class UpdateProgressRequestedEvent extends BaseDomainEvent {
  constructor(
    readonly projectEntity: ProjectAggregateRoot,
    readonly jobCompletionEntity: JobCompletionAggregateRoot,
    readonly requestorName: string,
  ) {
    super();
  }
}

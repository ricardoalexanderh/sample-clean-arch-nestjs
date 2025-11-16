import { BaseDomainEvent } from '@Domain/common/base-domain.event';
import { AdditionalInvoiceAggregateRoot, ProjectAggregateRoot } from '@Domain/models/project/project.model';

export class ProjectAdditionalAcceptedEvent extends BaseDomainEvent {
  constructor(
    readonly projectEntity: ProjectAggregateRoot,
    readonly additionalInvoiceEntities?: AdditionalInvoiceAggregateRoot[],
  ) {
    super();
  }
}

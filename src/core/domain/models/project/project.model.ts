import { ProjectCreatedEvent } from '@Domain/events/project/project-created.event';
import { AbstractModel } from '@Domain/common/abstract.model';
import {
  AdditionalInvoiceEntity,
  InvoiceEntity,
  InvoiceStatusEntity,
  JobCompletionEntity,
  JobEntity,
  JobStatusEntity,
  MemberEntity,
  PaymentStageEntity,
  PaymentStageVaEntity,
  ProjectEntity,
  ProjectFileEntity,
  ProjectStatusEntity,
  UserEntity,
  VaBankEntity,
} from '@prisma/client';
import { ProjectRejectedEvent } from '@Domain/events/project/project-rejected.event';
import { ProjectAcceptedEvent } from '@Domain/events/project/project-accepted.event';
import { ProjectResubmittedEvent } from '@Domain/events/project/project-resubmitted.event';
import { ProjectAdditionalSubmittedEvent } from '@Domain/events/project/project-additional-submitted.event';
import { ProjectAdditionalRejectedEvent } from '@Domain/events/project/project-additional-rejected.event';
import { ProjectAdditionalAcceptedEvent } from '@Domain/events/project/project-additional-accepted.event';
import { ProjectCompletedEvent } from '@Domain/events/project/project-completed.event';
import { ProjectRetentionCompletedEvent } from '@Domain/events/project/project-retention-completed.event';
import { ProjectRetentionStartedEvent } from '@Domain/events/project/project-retention-started.event';
import { MemberInvitedEvent } from '@Domain/events/project/member-invited.event';
import { MemberApprovalAccessGrantedEvent } from '@Domain/events/project/member-approval-access-granted.event';
import { UpdateProgressRequestedEvent } from '@Domain/events/project/update-progress-requested.event';
import { UpdateProgressRejectedEvent } from '@Domain/events/project/update-progress-rejected.event ';
import { UpdateProgressApprovedEvent } from '@Domain/events/project/update-progress-approved.event';

export type ProjectAggregateRoot = ProjectEntity & {
  invoice?: (InvoiceEntity & {
    paymentStage?: (PaymentStageEntity & {
      invoiceStatus?: InvoiceStatusEntity;
      paymentStageVa?: (PaymentStageVaEntity & {
        vaBank?: VaBankEntity;
        invoiceStatus?: InvoiceStatusEntity;
      })[];
    })[];
    invoiceStatus?: InvoiceStatusEntity;
  })[];
  job?: (JobEntity & {
    jobStatus?: JobStatusEntity;
  })[];
  userOwner?: UserEntity;
  userPro?: UserEntity;
  projectStatus?: ProjectStatusEntity;
  projectFile?: ProjectFileEntity[];
};

export type JobCompletionAggregateRoot = JobCompletionEntity & {
  job?: JobEntity;
};

export type AdditionalInvoiceAggregateRoot = AdditionalInvoiceEntity;

export type MemberAggregateRoot = MemberEntity & {
  user?: UserEntity;
};

export class Project extends AbstractModel {
  constructor(readonly projectEntity: ProjectAggregateRoot) {
    super();
  }

  onCreated() {
    this.apply(new ProjectCreatedEvent(this.projectEntity));
  }

  onResubmitted() {
    this.apply(new ProjectResubmittedEvent(this.projectEntity));
  }

  onAdditionalSubmitted() {
    this.apply(new ProjectAdditionalSubmittedEvent(this.projectEntity));
  }

  onRejected() {
    this.apply(new ProjectRejectedEvent(this.projectEntity));
  }

  onAdditionalRejected() {
    this.apply(new ProjectAdditionalRejectedEvent(this.projectEntity));
  }

  onAccepted() {
    this.apply(new ProjectAcceptedEvent(this.projectEntity));
  }

  onAdditionalAccepted(additionalInvoiceEntities?: AdditionalInvoiceAggregateRoot[]) {
    this.apply(new ProjectAdditionalAcceptedEvent(this.projectEntity, additionalInvoiceEntities));
  }

  onCompleted() {
    this.apply(new ProjectCompletedEvent(this.projectEntity));
  }

  onRetentionCompleted() {
    this.apply(new ProjectRetentionCompletedEvent(this.projectEntity));
  }

  onRetentionStarted() {
    this.apply(new ProjectRetentionStartedEvent(this.projectEntity));
  }

  onMemberInvited(memberEntity: MemberAggregateRoot, inviterName: string) {
    this.apply(
      new MemberInvitedEvent(this.projectEntity, memberEntity, inviterName),
    );
  }

  onMemberApprovalAccessGranted(
    memberEntity: MemberAggregateRoot,
    inviterName: string,
  ) {
    this.apply(
      new MemberApprovalAccessGrantedEvent(
        this.projectEntity,
        memberEntity,
        inviterName,
      ),
    );
  }

  onUpdateProgressRequested(jobCompletionEntity: JobCompletionAggregateRoot, requestorName: string) {
    this.apply(
      new UpdateProgressRequestedEvent(this.projectEntity, jobCompletionEntity, requestorName),
    );
  }

  onUpdateProgressApproved(jobCompletionEntity: JobCompletionAggregateRoot, approverName: string) {
    this.apply(
      new UpdateProgressApprovedEvent(this.projectEntity, jobCompletionEntity, approverName),
    );
  }

  onUpdateProgressRejected(jobCompletionEntity: JobCompletionAggregateRoot, rejectorName: string) {
    this.apply(
      new UpdateProgressRejectedEvent(this.projectEntity, jobCompletionEntity, rejectorName),
    );
  }
}

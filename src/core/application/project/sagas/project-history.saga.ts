import { Injectable, Logger } from '@nestjs/common';
import { ICommand, Saga, ofType } from '@nestjs/cqrs';
import { catchError, map, Observable } from 'rxjs';
import { ProjectAcceptedEvent } from '@Domain/events/project/project-accepted.event';
import { LogHistoryAcceptQuotationCommand } from '../commands/impl/log-history-accept-quotation.command';
import { ProjectCompletedEvent } from '@Domain/events/project/project-completed.event';
import { LogHistoryProjectCompletedCommand } from '../commands/impl/log-history-project-completed.command';
import { LogHistorySendAdditionalJobCommand } from '../commands/impl/log-history-send-additional-job.command';
import { ProjectAdditionalSubmittedEvent } from '@Domain/events/project/project-additional-submitted.event';
import { ProjectAdditionalAcceptedEvent } from '@Domain/events/project/project-additional-accepted.event';
import { LogHistoryAcceptAdditionalJobCommand } from '../commands/impl/log-history-accept-additional-job.command';
import { ProjectAdditionalRejectedEvent } from '@Domain/events/project/project-additional-rejected.event';
import { LogHistoryRejectAdditionalJobCommand } from '../commands/impl/log-history-reject-additional-job.command';
import { UpdateProgressRequestedEvent } from '@Domain/events/project/update-progress-requested.event';
import { LogHistoryUpdateProgressCommand } from '../commands/impl/log-history-update-progress.command';
import { UpdateProgressApprovedEvent } from '@Domain/events/project/update-progress-approved.event';
import { UpdateProgressRejectedEvent } from '@Domain/events/project/update-progress-rejected.event ';
import { LogHistoryRejectUpdateProgressCommand } from '../commands/impl/log-history-reject-update-progress.command';
import { LogHistoryApproveUpdateProgressCommand } from '../commands/impl/log-history-approve-update-progress.command';
import { ProjectRetentionStartedEvent } from '@Domain/events/project/project-retention-started.event';
import { LogHistoryProjectRetentionStartedCommand } from '../commands/impl/log-history-project-retention-started.command';
import * as moment from 'moment';
import { ProjectRetentionCompletedEvent } from '@Domain/events/project/project-retention-completed.event';
import { LogHistoryProjectRetentionCompletedCommand } from '../commands/impl/log-history-project-retention-completed.command';
import { ProjectDepositWithdrawRequestedEvent } from '@Domain/events/project/project-deposit-withdraw-requested.event';
import { LogHistoryWithdrawDepositCommand } from '../commands/impl/log-history-withdraw-deposit.command';
import { MemberInvitedEvent } from '@Domain/events/project/member-invited.event';
import { LogHistoryInviteMemberCommand } from '../commands/impl/log-history-invite-member.command';
import { MemberApprovalAccessGrantedEvent } from '@Domain/events/project/member-approval-access-granted.event';
import { LogHistoryGrantMemberApprovalAccessCommand } from '../commands/impl/log-history-grant-member-approval-access.command';

@Injectable()
export class ProjectHistorySaga {
  @Saga()
  AcceptQuotation = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(ProjectAcceptedEvent),
      map(
        (event) =>
          new LogHistoryAcceptQuotationCommand({
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
          }),
      ),
    );
  };

  @Saga()
  ProjectCompleted = (
    events$: Observable<any>,
  ): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(ProjectCompletedEvent),
      map(
        (event) =>
          new LogHistoryProjectCompletedCommand({
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  SendAdditionalJob = (
    events$: Observable<any>,
  ): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(ProjectAdditionalSubmittedEvent),
      map(
        (event) =>
          new LogHistorySendAdditionalJobCommand({
            projectId: event.projectEntity.id,
            proName: event.projectEntity.userPro.name,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  AcceptAdditionalJob = (
    events$: Observable<any>,
  ): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(ProjectAdditionalAcceptedEvent),
      map(
        (event) =>
          new LogHistoryAcceptAdditionalJobCommand({
            projectId: event.projectEntity.id,
            ownerName: event.projectEntity.userOwner.name,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  RejectAdditionalJob = (
    events$: Observable<any>,
  ): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(ProjectAdditionalRejectedEvent),
      map(
        (event) =>
          new LogHistoryRejectAdditionalJobCommand({
            projectId: event.projectEntity.id,
            ownerName: event.projectEntity.userOwner.name,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  UpdateProgress = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(UpdateProgressRequestedEvent),
      map(
        (event) =>
          new LogHistoryUpdateProgressCommand({
            projectId: event.projectEntity.id,
            proName: event.requestorName,//event.projectEntity.userPro.name,
            progressPercentage: +event.jobCompletionEntity.progress,
            taskName: event.jobCompletionEntity.job.jobName,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  ApproveUpdateProgress = (
    events$: Observable<any>,
  ): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(UpdateProgressApprovedEvent),
      map(
        (event) =>
          new LogHistoryApproveUpdateProgressCommand({
            projectId: event.projectEntity.id,
            ownerName: event.approverName,//event.projectEntity.userOwner.name,
            progressPercentage: +event.jobCompletionEntity.progress,
            taskName: event.jobCompletionEntity.job.jobName,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  RejectUpdateProgress = (
    events$: Observable<any>,
  ): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(UpdateProgressRejectedEvent),
      map(
        (event) =>
          new LogHistoryRejectUpdateProgressCommand({
            projectId: event.projectEntity.id,
            ownerName: event.rejectorName,//event.projectEntity.userOwner.name,
            progressPercentage: +event.jobCompletionEntity.progress,
            taskName: event.jobCompletionEntity.job.jobName,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  ProjectRetentionStarted = (
    events$: Observable<any>,
  ): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(ProjectRetentionStartedEvent),
      map(
        (event) =>
          new LogHistoryProjectRetentionStartedCommand({
            projectId: event.projectEntity.id,
            retentionEndDate: moment(event.projectEntity.retentionStartDate)
              .add(event.projectEntity.retentionDurationInMonths, 'months')
              .toDate(),
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  ProjectRetentionCompleted = (
    events$: Observable<any>,
  ): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(ProjectRetentionCompletedEvent),
      map(
        (event) =>
          new LogHistoryProjectRetentionCompletedCommand({
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  WithdrawDeposit = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(ProjectDepositWithdrawRequestedEvent),
      map(
        (event) =>
          new LogHistoryWithdrawDepositCommand({
            amount: +event.paymentRequestEntity.finalAmount,
            projectId: event.paymentRequestEntity.projectId,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  InviteMember = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(MemberInvitedEvent),
      map(
        (event) =>
          new LogHistoryInviteMemberCommand({
            userId: event.memberEntity.userId,
            inviterName: event.inviterName,
            phoneNumber: event.memberEntity.user.mobilePhone,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  GrantMemberApprovalAccess = (
    events$: Observable<any>,
  ): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(MemberApprovalAccessGrantedEvent),
      map(
        (event) =>
          new LogHistoryGrantMemberApprovalAccessCommand({
            userId: event.memberEntity.userId,
            inviterName: event.inviterName,
            phoneNumber: event.memberEntity.user.mobilePhone,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };
}

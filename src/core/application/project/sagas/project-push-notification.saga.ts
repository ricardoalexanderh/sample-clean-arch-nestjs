import { Injectable, Logger } from '@nestjs/common';
import { ICommand, Saga, ofType } from '@nestjs/cqrs';
import { catchError, map, Observable } from 'rxjs';
import { ProjectCreatedEvent } from '@Domain/events/project/project-created.event';
import { ProjectResubmittedEvent } from '@Domain/events/project/project-resubmitted.event';
import { SendNotificationSendQuotationCommand } from '@Application/project/commands/impl/send-notification-send-quotation.command';
import { ProjectAcceptedEvent } from '@Domain/events/project/project-accepted.event';
import { SendNotificationAcceptQuotationCommand } from '@Application/project/commands/impl/send-notification-accept-quotation.command';
import { ProjectRejectedEvent } from '@Domain/events/project/project-rejected.event';
import { SendNotificationRejectQuotationCommand } from '@Application/project/commands/impl/send-notification-reject-quotation.command';
import { ProjectCompletedEvent } from '@Domain/events/project/project-completed.event';
import { SendNotificationProjectCompletedCommand } from '../commands/impl/send-notification-project-completed.command';
import { ProjectAdditionalSubmittedEvent } from '@Domain/events/project/project-additional-submitted.event';
import { SendNotificationSendAdditionalJobCommand } from '../commands/impl/send-notification-send-additional-job.command';
import { SendNotificationAcceptAdditionalJobCommand } from '../commands/impl/send-notification-accept-additional-job.command';
import { SendNotificationRejectAdditionalJobCommand } from '../commands/impl/send-notification-reject-additional-job.command';
import { ProjectRetentionCompletedEvent } from '@Domain/events/project/project-retention-completed.event';
import { SendNotificationProjectRetentionCompletedCommand } from '../commands/impl/send-notification-project-retention-completed.command';
import { ProjectRetentionStartedEvent } from '@Domain/events/project/project-retention-started.event';
import { ProjectAdditionalRejectedEvent } from '@Domain/events/project/project-additional-rejected.event';
import { ProjectAdditionalAcceptedEvent } from '@Domain/events/project/project-additional-accepted.event';
import { SendNotificationProjectRetentionStartedCommand } from '../commands/impl/send-notification-project-retention-started.command';
import * as moment from 'moment';
import { InvoiceSentEvent } from '@Domain/events/payment/invoice-sent.event';
import { SendNotificationSendInvoiceCommand } from '../commands/impl/send-notification-send-invoice.command';
import { SendNotificationInviteMemberCommand } from '../commands/impl/send-notification-invite-member.command';
import { MemberInvitedEvent } from '@Domain/events/project/member-invited.event';
import { MemberApprovalAccessGrantedEvent } from '@Domain/events/project/member-approval-access-granted.event';
import { SendNotificationGrantMemberApprovalAccessCommand } from '../commands/impl/send-notification-grant-member-approval-access.command';
import { ProjectDepositWithdrawRequestedEvent } from '@Domain/events/project/project-deposit-withdraw-requested.event';
import { SendNotificationWithdrawDepositCommand } from '../commands/impl/send-notification-withdraw-deposit.command';

@Injectable()
export class ProjectPushNotificationSaga {
  @Saga()
  SendQuotation = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(ProjectCreatedEvent, ProjectResubmittedEvent),
      map(
        (event) =>
          new SendNotificationSendQuotationCommand({
            userId: event.projectEntity.ownerId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
            proName: event.projectEntity.userPro.name,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  AcceptQuotation = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(ProjectAcceptedEvent),
      map(
        (event) =>
          new SendNotificationAcceptQuotationCommand({
            userId: event.projectEntity.proId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
            invoiceNumber: event.projectEntity.invoice.find(
              (m) => m.termNumber === 1,
            ).invoiceNumber,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  RejectQuotation = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(ProjectRejectedEvent),
      map(
        (event) =>
          new SendNotificationRejectQuotationCommand({
            userId: event.projectEntity.proId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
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
          new SendNotificationProjectCompletedCommand({
            ownerUserId: event.projectEntity.ownerId,
            proUserId: event.projectEntity.proId,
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
          new SendNotificationSendAdditionalJobCommand({
            userId: event.projectEntity.ownerId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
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
          new SendNotificationAcceptAdditionalJobCommand({
            userId: event.projectEntity.proId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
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
          new SendNotificationRejectAdditionalJobCommand({
            userId: event.projectEntity.proId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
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
          new SendNotificationProjectRetentionStartedCommand({
            ownerUserId: event.projectEntity.ownerId,
            proUserId: event.projectEntity.proId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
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
          new SendNotificationProjectRetentionCompletedCommand({
            userId: event.projectEntity.proId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  SendInvoice = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(InvoiceSentEvent),
      map(
        (event) =>
          new SendNotificationSendInvoiceCommand({
            userId: event.invoiceEntity.project.ownerId,
            projectId: event.invoiceEntity.projectId,
            projectName: event.invoiceEntity.project.projectName,
            termNumber: event.invoiceEntity.termNumber,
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
          new SendNotificationInviteMemberCommand({
            userId: event.memberEntity.userId,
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
          new SendNotificationGrantMemberApprovalAccessCommand({
            userId: event.memberEntity.userId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
            ownerName: event.projectEntity.userOwner.name,
            proName: event.projectEntity.userPro.name,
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
          new SendNotificationWithdrawDepositCommand({
            userId: event.paymentRequestEntity.project.proId,
            amount: +event.paymentRequestEntity.finalAmount,
            projectId: event.paymentRequestEntity.projectId,
            projectName: event.paymentRequestEntity.project.projectName,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };
}

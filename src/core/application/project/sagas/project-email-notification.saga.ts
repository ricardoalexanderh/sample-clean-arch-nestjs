import { Injectable, Logger } from '@nestjs/common';
import { ICommand, Saga, ofType } from '@nestjs/cqrs';
import { catchError, map, Observable } from 'rxjs';
import { ProjectCreatedEvent } from '@Domain/events/project/project-created.event';
import { ProjectResubmittedEvent } from '@Domain/events/project/project-resubmitted.event';
import { ProjectAcceptedEvent } from '@Domain/events/project/project-accepted.event';
import { ProjectCompletedEvent } from '@Domain/events/project/project-completed.event';
import { ProjectRetentionCompletedEvent } from '@Domain/events/project/project-retention-completed.event';
import { ProjectRetentionStartedEvent } from '@Domain/events/project/project-retention-started.event';
import { ProjectAdditionalAcceptedEvent } from '@Domain/events/project/project-additional-accepted.event';
import { InvoiceSentEvent } from '@Domain/events/payment/invoice-sent.event';
import { ProjectDepositWithdrawRequestedEvent } from '@Domain/events/project/project-deposit-withdraw-requested.event';
import { SendEmailNotificationSendQuotationCommand } from '../commands/impl/send-email-notification-send-quotation.command';
import { SendEmailNotificationAcceptQuotationCommand } from '../commands/impl/send-email-notification-accept-quotation.command';
import { SendEmailNotificationProjectCompletedCommand } from '../commands/impl/send-email-notification-project-completed.command';
import { SendEmailNotificationAcceptAdditionalJobCommand } from '../commands/impl/send-email-notification-accept-additional-job.command';
import { SendEmailNotificationProjectRetentionStartedCommand } from '../commands/impl/send-email-notification-project-retention-started.command';
import { SendEmailNotificationProjectRetentionCompletedCommand } from '../commands/impl/send-email-notification-project-retention-completed.command';
import { SendEmailNotificationSendInvoiceCommand } from '../commands/impl/send-email-notification-send-invoice.command';
import { SendEmailNotificationWithdrawDepositCommand } from '../commands/impl/send-email-notification-withdraw-deposit.command';

@Injectable()
export class ProjectEmailNotificationSaga {
  @Saga()
  SendQuotation = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(ProjectCreatedEvent, ProjectResubmittedEvent),
      map(
        (event) =>
          new SendEmailNotificationSendQuotationCommand({
            userId: event.projectEntity.ownerId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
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
          new SendEmailNotificationAcceptQuotationCommand({
            userId: event.projectEntity.proId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
            uniqueProjectName: event.projectEntity.uniqueName,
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
          new SendEmailNotificationProjectCompletedCommand({
            ownerUserId: event.projectEntity.ownerId,
            proUserId: event.projectEntity.proId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
            uniqueProjectName: event.projectEntity.uniqueName,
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
          new SendEmailNotificationAcceptAdditionalJobCommand({
            userId: event.projectEntity.proId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
            additionalInvoices: event.additionalInvoiceEntities.map(data => ({
              invoiceNumber: data.invoiceNumber,
              termNumber: data.termNumber,
              invoiceDate: data.invoiceDate,
              amount: +data.amount,
              amountAfterTax: +data.amountAfterTax,
            })),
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
          new SendEmailNotificationProjectRetentionStartedCommand({
            ownerUserId: event.projectEntity.ownerId,
            proUserId: event.projectEntity.proId,
            projectId: event.projectEntity.id,
            projectName: event.projectEntity.projectName,
            retentionDuration: event.projectEntity.retentionDurationInMonths,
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
          new SendEmailNotificationProjectRetentionCompletedCommand({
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
          new SendEmailNotificationSendInvoiceCommand({
            userId: event.invoiceEntity.project.ownerId,
            projectId: event.invoiceEntity.projectId,
            projectName: event.invoiceEntity.project.projectName,
            uniqueProjectName: event.invoiceEntity.project.uniqueName,
            termNumber: event.invoiceEntity.termNumber,
            invoiceNumber: event.invoiceEntity.invoiceNumber,
            amount: +event.invoiceEntity.amount,
            amountAfterTax: +event.invoiceEntity.amountAfterTax,
            dueDate: event.invoiceEntity.invoiceDate,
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
          new SendEmailNotificationWithdrawDepositCommand({
            userId: event.paymentRequestEntity.project.proId,
            finalAmount: +event.paymentRequestEntity.finalAmount,
            projectId: event.paymentRequestEntity.projectId,
            uniqueProjectName: event.paymentRequestEntity.project.uniqueName,
            paymentRequestId: event.paymentRequestEntity.id,
            createdAt: event.paymentRequestEntity.createdAt,
            feeAmount: +event.paymentRequestEntity.feeAmount,
            pphAmount: +event.paymentRequestEntity.pphAmount,
            ppnAmount: +event.paymentRequestEntity.ppnAmount,
            retentionAmount: +event.paymentRequestEntity.retentionAmount,
            requestAmount: +event.paymentRequestEntity.requestAmount,
            bankAccountId: event.paymentRequestEntity.bankAccountId,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };//19
}

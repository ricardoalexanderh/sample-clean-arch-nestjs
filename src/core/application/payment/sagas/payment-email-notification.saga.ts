import { Injectable, Logger } from '@nestjs/common';
import { ICommand, ofType, Saga } from '@nestjs/cqrs';
import { catchError, map, Observable } from 'rxjs';
import { InvoicePaidEvent } from '@Domain/events/payment/invoice-paid.event';
import { SendNotificationInvoicePaidCommand } from '../commands/impl/send-notification-invoice-paid.command';
import { InvoiceFullyPaidEvent } from '@Domain/events/payment/invoice-fully-paid.event';
import { SendEmailNotificationInvoiceFullyPaidCommand } from '../commands/impl/send-email-notification-invoice-fully-paid.command';
import { SendEmailNotificationInvoicePaidCommand } from '../commands/impl/send-email-notification-invoice-paid.command';

@Injectable()
export class PaymentEmailNotificationSaga {
  @Saga()
  InvoicePaid = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(InvoicePaidEvent),
      map(
        (event) =>
          new SendEmailNotificationInvoicePaidCommand({
            invoiceId: event.paymentStageEntity.invoiceId,
            invoiceNumber: event.paymentStageEntity.invoice.invoiceNumber,
            ownerUserId: event.paymentStageEntity.invoice.project.ownerId,
            projectId: event.paymentStageEntity.invoice.projectId,
            paymentStageNumber: event.paymentStageEntity.stageNumber,
            projectName: event.paymentStageEntity.invoice.project.projectName,
            uniqueProjectName: event.paymentStageEntity.invoice.project.uniqueName,
            proUserId: event.paymentStageEntity.invoice.project.proId,
            paymentAmount: +event.paymentStageEntity.paymentAmount,
            paymentDate: event.paymentStageEntity.paymentDate,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  InvoiceFullyPaid = (
    events$: Observable<any>,
  ): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(InvoiceFullyPaidEvent),
      map(
        (event) =>
          new SendEmailNotificationInvoiceFullyPaidCommand({
            userId: event.invoiceEntity.project.ownerId,
            projectId: event.invoiceEntity.projectId,
            projectName: event.invoiceEntity.project.projectName,
            termNumber: event.invoiceEntity.termNumber,
            invoiceNumber: event.invoiceEntity.invoiceNumber,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };
}

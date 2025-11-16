import { Injectable, Logger } from '@nestjs/common';
import { ICommand, ofType, Saga } from '@nestjs/cqrs';
import { catchError, map, Observable } from 'rxjs';
import { InvoicePaidEvent } from '@Domain/events/payment/invoice-paid.event';
import { SendNotificationInvoicePaidCommand } from '../commands/impl/send-notification-invoice-paid.command';
import { InvoiceFullyPaidEvent } from '@Domain/events/payment/invoice-fully-paid.event';
import { SendNotificationInvoiceFullyPaidCommand } from '../commands/impl/send-notification-invoice-fully-paid.command';

@Injectable()
export class PaymentPushNotificationSaga {
  @Saga()
  InvoicePaid = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(InvoicePaidEvent),
      map(
        (event) =>
          new SendNotificationInvoicePaidCommand({
            invoiceId: event.paymentStageEntity.invoiceId,
            invoiceNumber: event.paymentStageEntity.invoice.invoiceNumber,
            ownerUserId: event.paymentStageEntity.invoice.project.ownerId,
            projectId: event.paymentStageEntity.invoice.projectId,
            paymentStageNumber: event.paymentStageEntity.stageNumber,
            projectName: event.paymentStageEntity.invoice.project.projectName,
            proUserId: event.paymentStageEntity.invoice.project.proId,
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
          new SendNotificationInvoiceFullyPaidCommand({
            userId: event.invoiceEntity.project.ownerId,
            projectId: event.invoiceEntity.projectId,
            projectName: event.invoiceEntity.project.projectName,
            termNumber: event.invoiceEntity.termNumber,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };
}

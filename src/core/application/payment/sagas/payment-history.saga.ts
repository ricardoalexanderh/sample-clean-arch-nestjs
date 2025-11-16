import { Injectable, Logger } from '@nestjs/common';
import { ICommand, ofType, Saga } from '@nestjs/cqrs';
import { catchError, map, Observable } from 'rxjs';
import { InvoicePaidEvent } from '@Domain/events/payment/invoice-paid.event';
import { LogHistoryInvoicePaidCommand } from '../commands/impl/log-history-invoice-paid.command';

@Injectable()
export class PaymentHistorySaga {
  @Saga()
  InvoicePaid = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(InvoicePaidEvent),
      map(
        (event) =>
          new LogHistoryInvoicePaidCommand({
            invoiceId: event.paymentStageEntity.invoiceId,
            invoiceNumber: event.paymentStageEntity.invoice.invoiceNumber,
            projectId: event.paymentStageEntity.invoice.projectId,
            paymentStageNumber: event.paymentStageEntity.stageNumber,
            ownerUserId: event.paymentStageEntity.invoice.project.ownerId,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };
}

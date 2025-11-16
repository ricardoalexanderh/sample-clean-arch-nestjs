import { Injectable, Logger } from '@nestjs/common';
import { ICommand, ofType, Saga } from '@nestjs/cqrs';
import { catchError, map, Observable } from 'rxjs';
import { BankAccountCreatedEvent } from '@Domain/events/user/bank-account-created.event';
import { SendNotificationAddBankAccountCommand } from '@Application/user/commands/impl/send-notification-add-bank-account.command';
import { SendNotificationDeleteBankAccountCommand } from '@Application/user/commands/impl/send-notification-delete-bank-account.command';
import { SendNotificationUpdateBankAccountCommand } from '@Application/user/commands/impl/send-notification-update-bank-account.command';
import { BankAccountDeletedEvent } from '@Domain/events/user/bank-account-deleted.event';
import { BankAccountUpdatedEvent } from '@Domain/events/user/bank-account-updated.event';

@Injectable()
export class UserPushNotificationSaga {
  @Saga()
  AddBankAccount = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(BankAccountCreatedEvent),
      map(
        (event) =>
          new SendNotificationAddBankAccountCommand({
            bankName: event.bankAccount.bank.name,
            userId: event.bankAccount.userId,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  UpdateBankAccount = (
    events$: Observable<any>,
  ): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(BankAccountUpdatedEvent),
      map(
        (event) =>
          new SendNotificationUpdateBankAccountCommand({
            bankName: event.bankAccount.bank.name,
            userId: event.bankAccount.userId,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };

  @Saga()
  DeleteBankAccount = (
    events$: Observable<any>,
  ): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(BankAccountDeletedEvent),
      map(
        (event) =>
          new SendNotificationDeleteBankAccountCommand({
            bankName: event.bankAccount.bank.name,
            userId: event.bankAccount.userId,
          }),
      ),
      catchError((e) => [Logger.log(e)]),
    );
  };
}

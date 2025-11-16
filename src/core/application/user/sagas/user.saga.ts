import { UserLoggedInEvent } from '@Domain/events/user/user-logged-in.event';
import { Injectable, Logger } from '@nestjs/common';
import { ICommand, ofType, Saga } from '@nestjs/cqrs';
import { catchError, map, Observable } from 'rxjs';
import { SendOtpCommand } from '@Application/user/commands/impl/send-otp.command';
import { HOUserRegisteredEvent } from '@Domain/events/user/ho-user-registered.event';

@Injectable()
export class UserSaga {
  @Saga()
  SendOTP = (events$: Observable<any>): Observable<void | ICommand> => {
    return events$.pipe(
      ofType(UserLoggedInEvent, HOUserRegisteredEvent),
      map((event) => new SendOtpCommand(event.userEntity)),
      catchError((e) => [Logger.log(e)]),
    );
  };
}

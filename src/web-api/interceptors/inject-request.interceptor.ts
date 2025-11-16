import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class InjectRequestInterceptor implements NestInterceptor {
  constructor(private type?: 'query' | 'body' | 'param') {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    if (this.type && request[this.type]) {
      request[this.type]['_requestContext'] = {
        user: request.user,
        params: request.params,
      };
    }

    return next.handle();
  }
}

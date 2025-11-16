import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Response } from 'express';
import { Reflector } from '@nestjs/core';
import { SuccessResponseTypeKey } from '@WebApi/decorators/success-response-message.decorator';
import { I18nContext } from 'nestjs-i18n';
import { SuccessResponseType } from '@WebApi/common/enums/success-response-type.enum';

interface ResponseObject<T> {
  data: T;
}

@Injectable()
export class SuccessResponseTransformInterceptor<T>
  implements NestInterceptor<T, ResponseObject<T>>
{
  constructor(private reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ResponseObject<T>> {
    const ctx = context.switchToHttp();
    const res: Response = ctx.getResponse<Response>();
    //Usually it's 200 / 201 / 204
    const { statusCode } = res;
    const i18n = I18nContext.current();
    const successResponseType: SuccessResponseType =
      this.reflector.get<SuccessResponseType>(
        SuccessResponseTypeKey,
        context.getHandler(),
      ) ?? SuccessResponseType.OK;

    return next.handle().pipe(
      map((data) => ({
        data,
        responseCode: {
          code: statusCode.toString(),
          message: i18n.t(successResponseType.toString()),
          metadata: [],
        },
      })),
    );
  }
}

import { BaseHttpException } from '@Application/common/exceptions/abstract-base-http.exception';
import { AlreadyExistsException } from '@Application/common/exceptions/already-exists.exception';
import { InvalidValidationException } from '@Application/common/exceptions/invalid-validation.exception';
import { MissingParameterException } from '@Application/common/exceptions/missing-parameter.exception';
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { I18nContext } from 'nestjs-i18n';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    // In certain situations `httpAdapter` might not be available in the
    // constructor method, thus we should resolve it here.
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();

    try {
      const i18n = I18nContext.current(host);

      //Log error for development purposes
      if (exception instanceof Error)
        Logger.log(`${exception.name}: ${exception.message}`);

      const httpStatus =
        exception instanceof HttpException
          ? exception.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR;

      const errorMessage =
        exception instanceof BaseHttpException
          ? exception.getMessage(i18n)
          : exception instanceof HttpException
          ? exception.message
          : i18n.t('web-api.exception.unhandled_error');

      const metadata =
        exception instanceof MissingParameterException ||
        exception instanceof InvalidValidationException ||
        exception instanceof AlreadyExistsException
          ? exception.getMetadata(i18n)
          : [];

      const responseBody = {
        data: {},
        responseCode: {
          code: httpStatus.toString(),
          message: errorMessage,
          metadata: metadata,
        },
      };

      httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
    } catch (err) {
      const responseBody = {
        data: {},
        responseCode: {
          code: HttpStatus.INTERNAL_SERVER_ERROR.toString(),
          message: HttpStatus.INTERNAL_SERVER_ERROR.toString(),
          metadata: [],
        },
      };
      httpAdapter.reply(
        ctx.getResponse(),
        responseBody,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

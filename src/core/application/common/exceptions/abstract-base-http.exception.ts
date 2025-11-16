import { HttpException } from '@nestjs/common';
import { I18nContext } from 'nestjs-i18n';
import { ExceptionMetadata } from '@Application/common/exceptions/exception-metadata';

export abstract class BaseHttpException extends HttpException {
  protected metadata: ExceptionMetadata[];

  abstract getMessage(i18n: I18nContext<Record<string, unknown>>);
  abstract getMetadata(i18n: I18nContext<Record<string, unknown>>);
}

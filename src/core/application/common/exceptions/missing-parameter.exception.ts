import { HttpStatus } from '@nestjs/common';
import { ExceptionParameter } from '@Application/common/exceptions/exception-parameter';
import { BaseHttpException } from '@Application/common/exceptions/abstract-base-http.exception';
import { I18nContext } from 'nestjs-i18n';

export class MissingParameterException extends BaseHttpException {
  constructor({ errorMessage = '', metadata = [] }: ExceptionParameter) {
    super(errorMessage, HttpStatus.BAD_REQUEST);
    this.message = errorMessage;
    this.metadata = metadata;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  getMetadata(i18n: I18nContext<Record<string, unknown>>) {
    return this.metadata;
  }

  getMessage(i18n: I18nContext<Record<string, unknown>>) {
    return this.message || i18n.t('application.exception.missing_parameter');
  }
}

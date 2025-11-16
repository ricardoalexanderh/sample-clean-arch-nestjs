import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { isEmpty } from 'lodash';
import { I18nContext, I18nValidationException } from 'nestjs-i18n';
import { formatI18nErrors } from 'nestjs-i18n/dist/utils/util';

@Catch(I18nValidationException)
export class ValidationExceptionFilter implements ExceptionFilter {
  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: I18nValidationException, host: ArgumentsHost): void {
    const i18n = I18nContext.current();

    const errors = formatI18nErrors(exception.errors ?? [], i18n.service, {
      lang: i18n.lang,
    });

    let flagMissingParameter = false;
    const metadataBadRequest = [];
    const metadataUnprocessableEntity = [];
    const allErrors = [];
    const recursiveContraints = (e) => {
      if (!isEmpty(e.constraints)) {
        allErrors.push({ property: e.property, constraints: e.constraints });
      }
      e.children && e.children.forEach(recursiveContraints);
    };
    errors.forEach(recursiveContraints);
    allErrors.forEach((error) => {
      Object.keys(error.constraints).forEach((value) => {
        if (value.includes('isNotEmpty') || value.includes('arrayNotEmpty')) {
          flagMissingParameter = true;
          const code = error.constraints[value].split('|')[0];
          const message = error.constraints[value].split('|')[1];
          metadataBadRequest.push({
            code,
            message,
            field: error.property,
            additionalData: [],
          });
        } else {
          const code = error.constraints[value].split('|')[0];
          const message = error.constraints[value].split('|')[1];
          //TODO: Able to handle Already Exists (409 CONFLICT)
          metadataUnprocessableEntity.push({
            code,
            message,
            field: error.property,
            additionalData: [],
          });
        }
      });
    });

    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();

    //TODO: Able to handle Already Exists (409 CONFLICT)
    const responseBody = {
      data: {},
      responseCode: {
        code: flagMissingParameter
          ? HttpStatus.BAD_REQUEST.toString()
          : HttpStatus.UNPROCESSABLE_ENTITY.toString(),
        message: flagMissingParameter
          ? i18n.t('application.exception.missing_parameter')
          : i18n.t('application.exception.invalid_validation'),
        metadata: flagMissingParameter
          ? metadataBadRequest
          : metadataUnprocessableEntity,
      },
    };

    httpAdapter.reply(
      ctx.getResponse(),
      responseBody,
      flagMissingParameter
        ? HttpStatus.BAD_REQUEST
        : HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }
}

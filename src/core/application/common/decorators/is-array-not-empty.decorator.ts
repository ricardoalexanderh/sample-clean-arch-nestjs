import { ArrayNotEmpty } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export const IsArrayNotEmpty = () =>
  ArrayNotEmpty({
    message: i18nValidationMessage('application.validation.missing_parameter'),
  });

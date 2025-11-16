import { IsNumberString as IsNumberStringDecorator } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export const IsNumericString = () =>
  IsNumberStringDecorator(
    {},
    {
      message: i18nValidationMessage('application.validation.numeric_only'),
    },
  );

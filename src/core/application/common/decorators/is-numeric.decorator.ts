import { IsNumber as IsNumberDecorator } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export const IsNumeric = () =>
  IsNumberDecorator(
    {},
    {
      message: i18nValidationMessage('application.validation.numeric_only'),
    },
  );

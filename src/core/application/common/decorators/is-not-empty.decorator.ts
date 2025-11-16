import { IsNotEmpty as IsNotEmptyDecorator } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export const IsNotEmpty = () =>
  IsNotEmptyDecorator({
    message: i18nValidationMessage('application.validation.missing_parameter'),
  });

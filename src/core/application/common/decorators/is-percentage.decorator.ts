import { Max as MaxDecorator } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export const IsPercentage = () =>
  MaxDecorator(100, {
    message: i18nValidationMessage('application.validation.max_percentage'),
  });

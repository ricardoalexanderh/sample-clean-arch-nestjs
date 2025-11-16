import { Min } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export const IsPositiveAmount = () =>
  Min(1, {
    message: i18nValidationMessage('application.validation.positive_amount_required'),
  });
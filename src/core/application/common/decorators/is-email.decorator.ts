import { IsEmail as IsEmailDecorator } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { Transform } from 'class-transformer';

export const NormalizeEmail = () =>
  Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    if (!value) return value;
    
    return value.trim().toLowerCase();
  });

export const IsEmail = () =>
  IsEmailDecorator(
    {},
    {
      message: i18nValidationMessage('application.validation.invalid_email'),
    },
  );

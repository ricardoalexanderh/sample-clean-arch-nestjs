import { IsMobilePhone as IsMobilePhoneDecorator } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { Transform } from 'class-transformer';

export const NormalizePhoneNumber = () =>
  Transform(({ value }) => {    
    if (typeof value !== 'string') return value;
    if (!value) return value;

    value = value.trim();
    
    // Remove leading +
    if (value.startsWith('+')) {
      return `${value.slice(1)}`;
    }    
    
    return value.replace('+', '').replace('-', '').replace(' ', '');
  });

export const IsMobilePhone = () =>
  //Support all locales
  IsMobilePhoneDecorator(
    undefined,
    {},
    { message: i18nValidationMessage('application.validation.invalid_phone') },
  );

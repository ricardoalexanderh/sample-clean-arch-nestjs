import { I18nContext } from 'nestjs-i18n';
import { AlreadyExistsException } from '@Application/common/exceptions/already-exists.exception';

export class InvalidRegistrationException extends AlreadyExistsException {
  constructor() {
    super({});
  }

  getMetadata(i18n: I18nContext<Record<string, unknown>>) {
    this.metadata = [
      {
        code: i18n.t('application.validation.phone_exists').split('|')[0],
        message: i18n.t('application.validation.phone_exists').split('|')[1],
        field: 'mobilePhone',
        additionalData: [],
      },
      {
        code: i18n.t('application.validation.email_exists').split('|')[0],
        message: i18n.t('application.validation.email_exists').split('|')[1],
        field: 'email',
        additionalData: [],
      },
    ];

    return this.metadata;
  }

  getMessage(i18n: I18nContext<Record<string, unknown>>) {
    this.message = i18n.t('infrastructure.message.invalid_register');
    return this.message;
  }
}

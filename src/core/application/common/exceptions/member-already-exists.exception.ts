import { I18nContext } from 'nestjs-i18n';
import { AlreadyExistsException } from '@Application/common/exceptions/already-exists.exception';

export class MemberAlreadyExistsException extends AlreadyExistsException {
  constructor() {
    super({});
  }

  getMetadata(i18n: I18nContext<Record<string, unknown>>) {
    this.metadata = [
      {
        code: i18n.t('application.validation.member_exists').split('|')[0],
        message: i18n.t('application.validation.member_exists').split('|')[1],
        field: 'mobilePhone',
        additionalData: [],
      },
      {
        code: i18n.t('application.validation.member_exists').split('|')[0],
        message: i18n.t('application.validation.member_exists').split('|')[1],
        field: 'email',
        additionalData: [],
      },
    ];

    return this.metadata;
  }
}

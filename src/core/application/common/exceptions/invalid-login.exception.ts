import { I18nContext } from 'nestjs-i18n';
import { UnauthorizedException } from '@Application/common/exceptions/unauthorized.exception';

export class InvalidLoginException extends UnauthorizedException {
  constructor() {
    super({});
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  getMetadata(i18n: I18nContext<Record<string, unknown>>) {
    return this.metadata;
  }

  getMessage(i18n: I18nContext<Record<string, unknown>>) {
    this.message = i18n.t('infrastructure.message.invalid_login');
    return this.message;
  }
}

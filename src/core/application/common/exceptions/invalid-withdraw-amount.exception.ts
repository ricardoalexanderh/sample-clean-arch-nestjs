import { I18nContext } from 'nestjs-i18n';
import { InvalidValidationException } from '@Application/common/exceptions/invalid-validation.exception';

export class InvalidWithdrawAmountException extends InvalidValidationException {
  constructor() {
    super({});
  }

  getMetadata(i18n: I18nContext<Record<string, unknown>>) {
    this.metadata = [
      {
        code: i18n
          .t('application.validation.invalid_withdraw_amount')
          .split('|')[0],
        message: i18n
          .t('application.validation.invalid_withdraw_amount')
          .split('|')[1],
        field: 'requestedAmountAfterPPN',
        additionalData: [],
      },
    ];

    return this.metadata;
  }
}
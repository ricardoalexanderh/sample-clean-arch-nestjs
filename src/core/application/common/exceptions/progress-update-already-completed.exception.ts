import { I18nContext } from 'nestjs-i18n';
import { InvalidValidationException } from '@Application/common/exceptions/invalid-validation.exception';

export class ProgressUpdateAlreadyCompletedException extends InvalidValidationException {
  constructor() {
    super({});
  }

  getMetadata(i18n: I18nContext<Record<string, unknown>>) {
    this.metadata = [
      {
        code: i18n
          .t('application.validation.progress_update_already_completed')
          .split('|')[0],
        message: i18n
          .t('application.validation.progress_update_already_completed')
          .split('|')[1],
        field: 'messageId',
        additionalData: [],
      },
    ];

    return this.metadata;
  }
}

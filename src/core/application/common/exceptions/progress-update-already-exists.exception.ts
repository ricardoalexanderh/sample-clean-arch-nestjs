import { I18nContext } from 'nestjs-i18n';
import { AlreadyExistsException } from '@Application/common/exceptions/already-exists.exception';

export class ProgressUpdateAlreadyExistsException extends AlreadyExistsException {
  constructor() {
    super({});
  }

  getMetadata(i18n: I18nContext<Record<string, unknown>>) {
    this.metadata = [
      {
        code: i18n
          .t('application.validation.progress_update_exists')
          .split('|')[0],
        message: i18n
          .t('application.validation.progress_update_exists')
          .split('|')[1],
        field: 'jobId',
        additionalData: [],
      },
    ];

    return this.metadata;
  }
}

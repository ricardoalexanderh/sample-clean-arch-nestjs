import { I18nContext } from 'nestjs-i18n';
import { InvalidValidationException } from './invalid-validation.exception';

export class ProjectIsInRevisionException extends InvalidValidationException {
  constructor() {
    super({});
  }

  getMetadata(i18n: I18nContext<Record<string, unknown>>) {
    this.metadata = [
      {
        code: i18n
          .t('application.validation.project_in_revision')
          .split('|')[0],
        message: i18n
          .t('application.validation.project_in_revision')
          .split('|')[1],
        field: 'projectId',
        additionalData: [],
      },
    ];

    return this.metadata;
  }
}

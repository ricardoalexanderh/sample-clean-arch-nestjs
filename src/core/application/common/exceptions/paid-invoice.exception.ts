import { I18nContext } from 'nestjs-i18n';
import { InvalidValidationException } from './invalid-validation.exception';

export class PaidInvoiceException extends InvalidValidationException {
  constructor() {
    super({});
  }

  getMetadata(i18n: I18nContext<Record<string, unknown>>) {
    this.metadata = [
      {
        code: i18n.t('application.validation.paid_invoice').split('|')[0],
        message: i18n.t('application.validation.paid_invoice').split('|')[1],
        field: 'invoiceId',
        additionalData: [],
      },
      {
        code: i18n.t('application.validation.paid_invoice').split('|')[0],
        message: i18n.t('application.validation.paid_invoice').split('|')[1],
        field: 'stageId',
        additionalData: [],
      },
    ];

    return this.metadata;
  }
}

import { LocalizationService } from '@Application/common/interfaces/localization.service';
import { Injectable } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class I18nLocalizationService extends LocalizationService {
  constructor(private readonly i18nService: I18nService) {
    super();
  }

  t(key: string): string {
    return this.i18nService.t(key);
  }
}

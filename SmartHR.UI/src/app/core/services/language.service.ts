import { Injectable, computed, signal } from '@angular/core';
import { TRANSLATIONS, AppLanguage } from '../i18n/translations';

export type { AppLanguage } from '../i18n/translations';

const LEGACY_STORAGE_KEY = 'smarthr-lang';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  /** Uygulama arayüzü Türkçe yayınlanır; dil değiştirici arayüzden kaldırılmıştır. */
  readonly language = signal<AppLanguage>('TR');

  readonly dictionary = computed(() => TRANSLATIONS[this.language()]);

  constructor() {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  }

  setLanguage(language: AppLanguage): void {
    this.language.set(language);
  }

  /** Anahtarı çevirir; seçili dilde yoksa Türkçe'ye, o da yoksa fallback/anahtara düşer. */
  t(key: string, fallback?: string): string {
    return this.dictionary()[key] ?? TRANSLATIONS.TR[key] ?? fallback ?? key;
  }

  /** `{0}`, `{1}` yer tutucularını doldurarak çevirir. */
  format(key: string, ...args: (string | number)[]): string {
    return args.reduce<string>((text, value, index) => text.replace(`{${index}}`, String(value)), this.t(key));
  }
}

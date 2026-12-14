import { Injectable } from '@angular/core';

/**
 * SmartHR tek tema (koyu lacivert / mor) olarak yayınlanır.
 * Servis, kök öğede `dark` sınıfını sabitler ve eski tema tercihini temizler.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly legacyStorageKey = 'smarthr-theme';

  apply(): void {
    document.documentElement.classList.add('dark');
    localStorage.removeItem(this.legacyStorageKey);
  }
}

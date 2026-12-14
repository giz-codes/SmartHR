import { Pipe, PipeTransform, inject } from '@angular/core';
import { LanguageService } from '../services/language.service';

@Pipe({
  name: 't',
  standalone: true,
  pure: false,
})
export class TranslatePipe implements PipeTransform {
  private readonly languageService = inject(LanguageService);

  transform(key: string, fallback?: string): string {
    // Depend on language signal so impure pipe refreshes on language change.
    this.languageService.language();
    return this.languageService.t(key, fallback);
  }
}

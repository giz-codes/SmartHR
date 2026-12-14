import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly languageService = inject(LanguageService);

  email = 'admin@smarthr.local';
  password = '';
  rememberMe = true;

  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showPassword = signal(false);

  readonly submitLabel = computed(() => {
    this.languageService.language();
    return this.isSubmitting()
      ? this.languageService.t('login.signingIn')
      : this.languageService.t('login.signIn');
  });

  submit(): void {
    if (this.isSubmitting()) {
      return;
    }

    this.errorMessage.set(null);

    const email = this.email.trim();
    if (!email || !this.password) {
      this.errorMessage.set(this.languageService.t('login.errorRequired'));
      return;
    }

    this.isSubmitting.set(true);
    this.authService.login({ email, password: this.password }, this.rememberMe).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        void this.router.navigateByUrl('/dashboard');
      },
      error: (err: unknown) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(this.resolveError(err));
      },
    });
  }

  togglePassword(): void {
    this.showPassword.update((value) => !value);
  }

  private resolveError(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return this.languageService.t('login.errorOffline');
      }
      if (err.status === 401) {
        return this.languageService.t('login.errorInvalid');
      }
      const message = (err.error as { message?: string } | null)?.message;
      if (message) {
        return message;
      }
    }
    return this.languageService.t('login.errorGeneric');
  }
}

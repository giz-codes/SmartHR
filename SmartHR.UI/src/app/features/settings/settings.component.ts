import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ApiConnectionService } from '../../core/services/api-connection.service';
import { LanguageService } from '../../core/services/language.service';
import { SettingsService } from '../../core/services/settings.service';
import { IconComponent } from '../../shared/icon/icon.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule, TranslatePipe, IconComponent],
  templateUrl: './settings.component.html',
})
export class SettingsComponent {
  private readonly settingsService = inject(SettingsService);
  private readonly apiConnection = inject(ApiConnectionService);
  private readonly languageService = inject(LanguageService);

  readonly isSubmitting = signal(false);
  readonly successMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);

  oldPassword = '';
  newPassword = '';
  confirmPassword = '';

  readonly submitLabel = computed(() => {
    this.languageService.language();
    return this.isSubmitting()
      ? this.languageService.t('common.saving')
      : this.languageService.t('settings.updatePassword');
  });

  submit(): void {
    if (this.isSubmitting()) {
      return;
    }

    this.successMessage.set(null);
    this.errorMessage.set(null);

    if (!this.oldPassword || !this.newPassword || !this.confirmPassword) {
      this.errorMessage.set(this.languageService.t('settings.passwordRequired'));
      return;
    }
    if (this.newPassword.length < 6) {
      this.errorMessage.set(this.languageService.t('settings.passwordTooShort'));
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage.set(this.languageService.t('settings.passwordMismatch'));
      return;
    }

    this.isSubmitting.set(true);
    this.settingsService
      .changePassword({
        oldPassword: this.oldPassword,
        newPassword: this.newPassword,
        confirmPassword: this.confirmPassword,
      })
      .subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.apiConnection.markOnline();
          this.resetForm();
          this.successMessage.set(this.languageService.t('settings.passwordUpdated'));
        },
        error: (error: unknown) => {
          this.isSubmitting.set(false);
          if (this.apiConnection.isUnavailable(error)) {
            this.apiConnection.markOffline();
          }
          this.errorMessage.set(this.resolveError(error));
        },
      });
  }

  cancel(): void {
    this.resetForm();
    this.successMessage.set(null);
    this.errorMessage.set(null);
  }

  private resetForm(): void {
    this.oldPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
  }

  private resolveError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return this.languageService.t('settings.passwordOffline');
      }
      const message = (error.error as { message?: string } | null)?.message;
      if (message) {
        return message;
      }
    }
    return this.languageService.t('settings.passwordFailed');
  }
}

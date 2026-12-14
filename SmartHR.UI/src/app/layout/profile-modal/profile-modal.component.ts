import { HttpErrorResponse } from '@angular/common/http';
import { Component, HostListener, OnInit, computed, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ApiConnectionService } from '../../core/services/api-connection.service';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';
import { SettingsService } from '../../core/services/settings.service';
import { IconComponent } from '../../shared/icon/icon.component';

/** Sol alttaki profil kartından açılan "Profil Ayarları" penceresi. */
@Component({
  selector: 'app-profile-modal',
  standalone: true,
  imports: [FormsModule, TranslatePipe, IconComponent],
  templateUrl: './profile-modal.component.html',
})
export class ProfileModalComponent implements OnInit {
  private readonly settingsService = inject(SettingsService);
  private readonly authService = inject(AuthService);
  private readonly languageService = inject(LanguageService);
  private readonly apiConnection = inject(ApiConnectionService);

  readonly closed = output<void>();

  readonly loading = signal(true);
  readonly isSubmitting = signal(false);
  readonly successMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);

  fullName = '';
  email = '';
  readonly role = signal('');
  readonly department = signal('');

  readonly roleLabel = computed(() => {
    this.languageService.language();
    const role = this.role();
    return role ? this.languageService.t(`role.${role}`, role) : '';
  });

  readonly saveLabel = computed(() => {
    this.languageService.language();
    return this.isSubmitting()
      ? this.languageService.t('common.saving')
      : this.languageService.t('profile.save');
  });

  readonly avatarSeed = computed(() => (this.fullName || 'SmartHR').replace(/\s+/g, ''));

  ngOnInit(): void {
    this.settingsService.getProfile().subscribe({
      next: (profile) => {
        this.fullName = profile.fullName;
        this.email = profile.email;
        this.role.set(profile.role);
        this.department.set(profile.department ?? '');
        this.loading.set(false);
      },
      error: (error: unknown) => {
        // Backend erişilemezse oturumdaki bilgilerle salt-okunur özet göster.
        const user = this.authService.currentUser();
        this.fullName = user ? `${user.firstName} ${user.lastName}`.trim() : '';
        this.email = user?.email ?? '';
        this.role.set(user?.role ?? '');
        if (this.apiConnection.isUnavailable(error)) {
          this.apiConnection.markOffline();
          this.errorMessage.set(this.languageService.t('profile.offline'));
        }
        this.loading.set(false);
      },
    });
  }

  @HostListener('document:keydown.escape')
  close(): void {
    this.closed.emit();
  }

  save(): void {
    if (this.isSubmitting() || this.loading()) {
      return;
    }

    this.successMessage.set(null);
    this.errorMessage.set(null);

    if (!this.fullName.trim() || !this.email.trim()) {
      this.errorMessage.set(this.languageService.t('profile.required'));
      return;
    }

    this.isSubmitting.set(true);
    this.settingsService
      .updateProfile({ fullName: this.fullName.trim(), email: this.email.trim() })
      .subscribe({
        next: (profile) => {
          this.fullName = profile.fullName;
          this.email = profile.email;
          this.isSubmitting.set(false);
          this.successMessage.set(this.languageService.t('profile.saved'));
        },
        error: (error: unknown) => {
          this.isSubmitting.set(false);
          this.errorMessage.set(this.resolveError(error));
        },
      });
  }

  private resolveError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return this.languageService.t('profile.offline');
      }
      const message = (error.error as { message?: string } | null)?.message;
      if (message) {
        return message;
      }
    }
    return this.languageService.t('profile.failed');
  }
}

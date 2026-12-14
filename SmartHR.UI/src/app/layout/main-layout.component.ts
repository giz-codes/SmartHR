import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { ApiConnectionService } from '../core/services/api-connection.service';
import { LanguageService } from '../core/services/language.service';
import { IconComponent, IconName } from '../shared/icon/icon.component';
import { HeaderComponent } from './header/header.component';
import { ProfileModalComponent } from './profile-modal/profile-modal.component';
import { SidebarComponent } from './sidebar/sidebar.component';

export const PAGE_ICONS: Record<string, IconName> = {
  dashboard: 'home',
  employees: 'users',
  aiChurn: 'shield',
  leaveRequests: 'calendar',
  performance: 'trending-up',
  settings: 'settings',
};

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    SidebarComponent,
    HeaderComponent,
    ProfileModalComponent,
    TranslatePipe,
    IconComponent,
  ],
  templateUrl: './main-layout.component.html',
})
export class MainLayoutComponent {
  private readonly router = inject(Router);
  private readonly languageService = inject(LanguageService);
  readonly apiConnection = inject(ApiConnectionService);

  readonly profileOpen = signal(false);

  private readonly routeKey = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.resolveKey(this.router.url)),
      startWith(this.resolveKey(this.router.url))
    ),
    { initialValue: 'dashboard' }
  );

  readonly pageTitle = computed(() => {
    this.languageService.language();
    return this.languageService.t(`nav.${this.routeKey()}`);
  });

  readonly isDashboard = computed(() => this.routeKey() === 'dashboard');

  /** Her sayfanın başlık alanındaki sade bağlam ikonu (sidebar ikonlarıyla aynı). */
  readonly pageIcon = computed<IconName>(() => PAGE_ICONS[this.routeKey()] ?? 'dashboard');

  readonly pageSubtitle = computed(() => {
    this.languageService.language();
    return this.languageService.t(`page.${this.routeKey()}.subtitle`);
  });

  reload(): void {
    window.location.reload();
  }

  private resolveKey(url: string): string {
    if (url.includes('/employees')) return 'employees';
    if (url.includes('/risk-analytics')) return 'aiChurn';
    if (url.includes('/leave-requests')) return 'leaveRequests';
    if (url.includes('/performance')) return 'performance';
    if (url.includes('/settings')) return 'settings';
    return 'dashboard';
  }
}

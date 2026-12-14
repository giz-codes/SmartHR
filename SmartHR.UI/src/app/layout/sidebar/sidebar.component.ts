import { Component, computed, inject, output } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';
import { IconComponent, IconName } from '../../shared/icon/icon.component';

interface NavItem {
  labelKey: string;
  icon: IconName;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslatePipe, IconComponent],
  templateUrl: './sidebar.component.html',
})
export class SidebarComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly languageService = inject(LanguageService);

  readonly openProfile = output<void>();

  readonly navItems: NavItem[] = [
    { labelKey: 'nav.dashboard', icon: 'home', route: '/dashboard' },
    { labelKey: 'nav.employees', icon: 'users', route: '/employees' },
    { labelKey: 'nav.aiChurn', icon: 'shield', route: '/risk-analytics' },
    { labelKey: 'nav.leaveRequests', icon: 'calendar', route: '/leave-requests' },
    { labelKey: 'nav.performance', icon: 'trending-up', route: '/performance' },
    { labelKey: 'nav.settings', icon: 'settings', route: '/settings' },
  ];

  readonly displayName = computed(() => {
    const user = this.authService.currentUser();
    if (!user) {
      return this.languageService.t('nav.guest');
    }
    return `${user.firstName} ${user.lastName}`.trim() || user.email;
  });

  readonly displayRole = computed(() => {
    const role = this.authService.currentUser()?.role;
    return role ? this.languageService.t(`role.${role}`, role) : '';
  });

  readonly avatarSeed = computed(() => this.displayName().replace(/\s+/g, '') || 'SmartHR');

  logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/login');
  }
}

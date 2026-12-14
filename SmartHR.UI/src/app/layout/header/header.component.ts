import { Component, input } from '@angular/core';
import { IconComponent, IconName } from '../../shared/icon/icon.component';

/**
 * Sayfa başlık alanı. Kontrol Paneli'nde şeffaftır (ağ deseni sayfa arka planında durur);
 * diğer sayfalarda bağlama uygun sade bir ikon rozeti kullanılır.
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly icon = input<IconName>('dashboard');
  readonly showIllustration = input(false);
}

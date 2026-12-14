import { Injectable, signal } from '@angular/core';

/** Backend erişilebilirlik durumunu tutar; yalnızca ağ/sunucu hatalarında "çevrimdışı" sayılır. */
@Injectable({ providedIn: 'root' })
export class ApiConnectionService {
  readonly isOffline = signal(false);

  markOffline(): void {
    this.isOffline.set(true);
  }

  markOnline(): void {
    this.isOffline.set(false);
  }

  dismiss(): void {
    this.isOffline.set(false);
  }

  /** Bağlantı kurulamadı (status 0) veya sunucu çöktü (5xx) ise true. */
  isUnavailable(error: unknown): boolean {
    const status = (error as { status?: number } | null)?.status;
    return status === 0 || (typeof status === 'number' && status >= 500);
  }
}

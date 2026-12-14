import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import {
  ChangePasswordRequest,
  UpdateProfileRequest,
  UserProfile,
} from '../models/settings.model';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly resource = '/settings';

  getProfile(): Observable<UserProfile> {
    return this.api.get<UserProfile>(`${this.resource}/profile`);
  }

  updateProfile(payload: UpdateProfileRequest): Observable<UserProfile> {
    return this.api
      .put<UserProfile>(`${this.resource}/profile`, payload)
      .pipe(tap((profile) => this.authService.applyProfile(profile)));
  }

  changePassword(payload: ChangePasswordRequest): Observable<{ message: string }> {
    return this.api.post<{ message: string }>(`${this.resource}/change-password`, payload);
  }
}

import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';
import { UserProfile } from '../models/settings.model';
import { ApiService } from './api.service';

const TOKEN_KEY = 'smarthr_access_token';
const USER_KEY = 'smarthr_auth_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly resource = '/auth';

  readonly currentUser = signal<AuthResponse | null>(this.readStoredUser());

  login(payload: LoginRequest, rememberMe = true): Observable<AuthResponse> {
    return this.api
      .post<AuthResponse>(`${this.resource}/login`, payload)
      .pipe(tap((response) => this.persistSession(response, rememberMe)));
  }

  register(payload: RegisterRequest, rememberMe = true): Observable<AuthResponse> {
    return this.api
      .post<AuthResponse>(`${this.resource}/register`, payload)
      .pipe(tap((response) => this.persistSession(response, rememberMe)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
  }

  /** Token mevcut ve süresi dolmamışsa true; süresi dolmuşsa oturumu temizler. */
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }
    if (this.isExpired(token)) {
      this.logout();
      return false;
    }
    return true;
  }

  /** Profil güncellemesinden sonra yerel oturum bilgisini (ad, e-posta) senkronize eder. */
  applyProfile(profile: UserProfile): void {
    const user = this.currentUser();
    if (!user) {
      return;
    }

    const updated: AuthResponse = {
      ...user,
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
    };
    const storage = localStorage.getItem(USER_KEY) !== null ? localStorage : sessionStorage;
    storage.setItem(USER_KEY, JSON.stringify(updated));
    this.currentUser.set(updated);
  }

  private persistSession(response: AuthResponse, rememberMe: boolean): void {
    this.logout();
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, response.token);
    storage.setItem(USER_KEY, JSON.stringify(response));
    this.currentUser.set(response);
  }

  private isExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
    } catch {
      return true;
    }
  }

  private readStoredUser(): AuthResponse | null {
    const raw = localStorage.getItem(USER_KEY) ?? sessionStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as AuthResponse;
    } catch {
      return null;
    }
  }
}

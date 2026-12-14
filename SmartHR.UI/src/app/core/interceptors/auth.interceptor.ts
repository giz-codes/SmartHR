import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();

  const request = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(request).pipe(
    catchError((error: unknown) => {
      // Süresi dolmuş / geçersiz token: oturumu kapat ve giriş sayfasına yönlendir.
      const isLoginCall = req.url.includes('/auth/login');
      if (error instanceof HttpErrorResponse && error.status === 401 && token && !isLoginCall) {
        authService.logout();
        void router.navigateByUrl('/login');
      }
      return throwError(() => error);
    })
  );
};

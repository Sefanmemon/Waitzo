import { HttpClient, type HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError, firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  clearStoredAuthToken,
  getStoredAuthToken,
  getStoredRefreshToken,
  isRememberedDevice,
  persistAuthToken,
} from './auth-token.util';

interface RefreshResponse {
  success: boolean;
  data: { token: string; refreshToken?: string };
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const http = inject(HttpClient);
  const token = getStoredAuthToken();

  const authReq =
    token && !req.headers.has('Authorization') ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(authReq).pipe(
    catchError((error: unknown) => {
      const httpError = error as HttpErrorResponse;
      const isAuthEndpoint = req.url.includes('/auth/login') || req.url.includes('/auth/refresh');
      const refreshToken = getStoredRefreshToken();

      if (httpError?.status === 401 && !isAuthEndpoint && refreshToken) {
        const remember = isRememberedDevice();
        return from(
          firstValueFrom(http.post<RefreshResponse>(`${environment.apiBaseUrl}/auth/refresh`, { refreshToken })),
        ).pipe(
          switchMap((res) => {
            if (!res?.data?.token) {
              clearStoredAuthToken();
              return throwError(() => error);
            }
            persistAuthToken(res.data.token, remember, res.data.refreshToken);
            const retried = req.clone({ setHeaders: { Authorization: `Bearer ${res.data.token}` } });
            return next(retried);
          }),
          catchError(() => {
            clearStoredAuthToken();
            return throwError(() => error);
          }),
        );
      }

      return throwError(() => error);
    }),
  );
};

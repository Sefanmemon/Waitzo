import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  SESSION_USER_KEY,
  clearStoredAuthToken,
  getStoredAuthToken,
  getStoredRefreshToken,
  persistAuthToken,
} from './auth-token.util';
import { AUTH_PROVIDER, type AuthUser, type LoginCredentials, type UserRole } from './auth.models';

interface ApiAuthPayload {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
    token: string;
    refreshToken?: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient, { optional: true });
  private readonly provider = inject(AUTH_PROVIDER, { optional: true }) ?? new environment.authProviderClass();

  private readonly currentUserSignal = signal<AuthUser | null>(this.restoreSession());

  readonly user = this.currentUserSignal.asReadonly();

  get isAuthenticated(): boolean {
    return this.currentUserSignal() !== null;
  }

  get role(): UserRole | null {
    return this.currentUserSignal()?.role ?? null;
  }

  get token(): string | null {
    return getStoredAuthToken();
  }

  defaultRouteForRole(role: UserRole): string {
    return role === 'customer' ? '/customer' : '/overview';
  }

  defaultRouteForCurrentUser(): string {
    const active = this.currentUserSignal();
    return active ? this.defaultRouteForRole(active.role) : '/sign-in';
  }

  async login(credentials: LoginCredentials): Promise<AuthUser> {
    const authenticatedUser = await this.provider.authenticate(credentials);
    this.persistSession(authenticatedUser, credentials.rememberDevice);
    return authenticatedUser;
  }

  async registerWorkspace(businessName: string, email: string, password: string): Promise<AuthUser> {
    if (!this.http) {
      this.createWorkspaceSession(businessName, email);
      return this.currentUserSignal() as AuthUser;
    }

    try {
      const response = await firstValueFrom(
        this.http.post<ApiAuthPayload>(`${environment.apiBaseUrl}/auth/register-workspace`, {
          businessName: businessName.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      );
      const { user, token, refreshToken } = response.data;
      persistAuthToken(token, false, refreshToken);
      this.persistSession(user, false);
      return user;
    } catch (error) {
      if (error instanceof HttpErrorResponse) {
        const message =
          (error.error as { message?: string } | null)?.message ||
          (error.status === 0
            ? 'Cannot reach the Waitzo backend server. Please make sure the API is running.'
            : 'Unable to create workspace. Please check your details and try again.');
        throw new Error(message, { cause: error });
      }
      throw error instanceof Error ? error : new Error('Unable to create workspace.');
    }
  }

  async requestPasswordReset(email: string): Promise<void> {
    if (!this.http) {
      return;
    }
    await firstValueFrom(
      this.http.post(`${environment.apiBaseUrl}/auth/forgot-password`, {
        email: email.trim().toLowerCase(),
      }),
    );
  }

  createWorkspaceSession(businessName: string, email: string): void {
    const cleanEmail = email.trim().toLowerCase();
    const label = businessName.trim().toUpperCase() || 'WAITZO CLINIC';
    const user: AuthUser = {
      email: cleanEmail,
      name: cleanEmail.split('@')[0] || 'Owner',
      initials: label.slice(0, 2) || 'ST',
      role: 'business_admin',
      businessLabel: label,
    };
    this.persistSession(user, false);
  }

  logout(): void {
    const currentToken = getStoredAuthToken();
    const refreshToken = getStoredRefreshToken();
    if (this.http && currentToken) {
      void firstValueFrom(this.http.post(`${environment.apiBaseUrl}/auth/logout`, { refreshToken })).catch(
        () => undefined,
      );
    }
    this.currentUserSignal.set(null);
    this.clearStoredSession();
    void this.router.navigate(['/sign-in'], { replaceUrl: true });
  }

  private persistSession(user: AuthUser, rememberDevice: boolean): void {
    this.currentUserSignal.set(user);
    this.clearStoredUser();
    const serialized = JSON.stringify(user);
    try {
      if (rememberDevice) {
        globalThis.localStorage?.setItem(SESSION_USER_KEY, serialized);
      } else {
        globalThis.sessionStorage?.setItem(SESSION_USER_KEY, serialized);
      }
    } catch {
      // Storage unavailable in restricted browser context; keep in-memory session active.
    }
  }

  private restoreSession(): AuthUser | null {
    try {
      const raw =
        globalThis.sessionStorage?.getItem(SESSION_USER_KEY) ?? globalThis.localStorage?.getItem(SESSION_USER_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as Partial<AuthUser>;
      if (
        typeof parsed.email === 'string' &&
        typeof parsed.name === 'string' &&
        typeof parsed.initials === 'string' &&
        (parsed.role === 'customer' || parsed.role === 'business_admin')
      ) {
        return parsed as AuthUser;
      }
    } catch {
      this.clearStoredSession();
    }
    return null;
  }

  private clearStoredUser(): void {
    try {
      globalThis.sessionStorage?.removeItem(SESSION_USER_KEY);
      globalThis.localStorage?.removeItem(SESSION_USER_KEY);
    } catch {
      // Ignore storage access failures.
    }
  }

  private clearStoredSession(): void {
    this.clearStoredUser();
    clearStoredAuthToken();
  }
}

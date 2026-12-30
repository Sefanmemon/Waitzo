import { InjectionToken } from '@angular/core';

export type UserRole = 'customer' | 'business_admin';

export interface AuthUser {
  email: string;
  name: string;
  initials: string;
  role: UserRole;
  businessLabel?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberDevice: boolean;
}

export interface AuthProvider {
  authenticate(credentials: LoginCredentials): Promise<AuthUser>;
}

export const AUTH_PROVIDER = new InjectionToken<AuthProvider>('AUTH_PROVIDER');

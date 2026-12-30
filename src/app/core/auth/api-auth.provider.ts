import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { ApiService } from '../../shared/services/api.service';

import { persistAuthToken } from './auth-token.util';
import { type AuthProvider, type AuthUser, type LoginCredentials } from './auth.models';

interface LoginResponseData {
  user: AuthUser;
  token: string;
  refreshToken?: string;
}

@Injectable()
export class ApiAuthProvider implements AuthProvider {
  private readonly api = inject(ApiService);

  async authenticate(credentials: LoginCredentials): Promise<AuthUser> {
    try {
      const response = await this.api.post<LoginResponseData>('/auth/login', {
        email: credentials.email.trim().toLowerCase(),
        password: credentials.password,
        rememberDevice: credentials.rememberDevice,
      });

      const { user, token, refreshToken } = response.data;
      if (!user || !token) {
        throw new Error('Authentication response was incomplete.');
      }

      persistAuthToken(token, credentials.rememberDevice, refreshToken);
      return user;
    } catch (error) {
      if (error instanceof HttpErrorResponse) {
        const message =
          (error.error as { message?: string } | null)?.message ||
          (error.status === 0
            ? 'Cannot reach the Waitzo backend server. Please make sure the API is running.'
            : 'Invalid email or password. Please check your credentials and try again.');
        throw new Error(message, { cause: error });
      }
      throw error instanceof Error ? error : new Error('Unable to sign in. Please try again.');
    }
  }
}

import { Injectable } from '@angular/core';

import { type AuthProvider, type AuthUser, type LoginCredentials } from './auth.models';
import { sha256Hex } from './sha256';

interface DevAccount {
  email: string;
  passwordHash: string;
  user: AuthUser;
}

/**
 * Temporary development-only authentication provider.
 * Excluded from production bundles via environment file replacement.
 */
@Injectable()
export class DevAuthProvider implements AuthProvider {
  private readonly accounts: DevAccount[] = [
    {
      email: 'sefanimemon@gmail.com',
      passwordHash: '0e46b0c0f39c47f5ec70ea73cddfe37dc1f130b0eead234677c626dc571ec547',
      user: {
        email: 'sefanimemon@gmail.com',
        name: 'Sefan Memon',
        initials: 'SM',
        role: 'customer',
      },
    },
    {
      email: 'sefan.jilani.tech.solution@gmail.com',
      passwordHash: '0e46b0c0f39c47f5ec70ea73cddfe37dc1f130b0eead234677c626dc571ec547',
      user: {
        email: 'sefan.jilani.tech.solution@gmail.com',
        name: 'Sefan Jilani',
        initials: 'SJ',
        role: 'business_admin',
        businessLabel: 'WAITZO CLINIC',
      },
    },
  ];

  async authenticate(credentials: LoginCredentials): Promise<AuthUser> {
    const normalizedEmail = credentials.email.trim().toLowerCase();
    const enteredHash = sha256Hex(credentials.password);

    await new Promise((resolve) => setTimeout(resolve, 180));

    const matched = this.accounts.find(
      (account) => account.email === normalizedEmail && account.passwordHash === enteredHash,
    );

    if (!matched) {
      throw new Error('Invalid email or password. Please check your credentials and try again.');
    }

    return matched.user;
  }
}

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AUTH_PROVIDER } from './auth.models';
import { AuthService } from './auth.service';
import { DevAuthProvider } from './dev-auth.provider';

describe('AuthService', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'sign-in', redirectTo: '' }]),
        { provide: AUTH_PROVIDER, useClass: DevAuthProvider },
      ],
    });
  });

  it('should authenticate customer and store session without password', async () => {
    const auth = TestBed.inject(AuthService);
    const user = await auth.login({
      email: 'sefanimemon@gmail.com',
      password: 'Sefan@9799',
      rememberDevice: true,
    });

    expect(user.role).toBe('customer');
    expect(auth.defaultRouteForRole(user.role)).toBe('/customer');
    const saved = localStorage.getItem('waitzo.auth.user') ?? '';
    expect(saved).toContain('customer');
    expect(saved).not.toContain('Sefan@9799');
  });

  it('should authenticate business admin and clear session on logout', async () => {
    const auth = TestBed.inject(AuthService);
    const user = await auth.login({
      email: 'sefan.jilani.tech.solution@gmail.com',
      password: 'Sefan@9799',
      rememberDevice: false,
    });

    expect(user.role).toBe('business_admin');
    expect(auth.defaultRouteForRole(user.role)).toBe('/overview');

    auth.logout();
    expect(auth.isAuthenticated).toBe(false);
    expect(sessionStorage.getItem('waitzo.auth.user')).toBeNull();
  });
});

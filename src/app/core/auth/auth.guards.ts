import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';

import { type UserRole } from './auth.models';
import { AuthService } from './auth.service';

export const guestOnlyGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated) {
    return router.createUrlTree([auth.defaultRouteForCurrentUser()]);
  }
  return true;
};

export function roleGuard(allowedRole: UserRole): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    const user = auth.user();
    if (!user) {
      return router.createUrlTree(['/sign-in']);
    }
    if (user.role !== allowedRole) {
      return router.createUrlTree([auth.defaultRouteForRole(user.role)]);
    }
    return true;
  };
}

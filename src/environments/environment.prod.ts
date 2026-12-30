import { ApiAuthProvider } from '../app/core/auth/api-auth.provider';

export const environment = {
  production: true,
  useDevAuth: false,
  apiBaseUrl: '/api/v1',
  authProviderClass: ApiAuthProvider,
};

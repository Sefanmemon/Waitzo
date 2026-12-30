import { ApiAuthProvider } from '../app/core/auth/api-auth.provider';

export const environment = {
  production: false,
  useDevAuth: false,
  apiBaseUrl: 'http://localhost:5050/api/v1',
  authProviderClass: ApiAuthProvider,
};

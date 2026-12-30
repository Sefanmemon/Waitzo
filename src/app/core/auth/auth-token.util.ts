export const AUTH_TOKEN_KEY = 'waitzo.auth.token';
export const REFRESH_TOKEN_KEY = 'waitzo.auth.refreshToken';
export const SESSION_USER_KEY = 'waitzo.auth.user';

export function getStoredAuthToken(): string | null {
  try {
    return (
      globalThis.sessionStorage?.getItem(AUTH_TOKEN_KEY) ?? globalThis.localStorage?.getItem(AUTH_TOKEN_KEY) ?? null
    );
  } catch {
    return null;
  }
}

export function getStoredRefreshToken(): string | null {
  try {
    return (
      globalThis.sessionStorage?.getItem(REFRESH_TOKEN_KEY) ??
      globalThis.localStorage?.getItem(REFRESH_TOKEN_KEY) ??
      null
    );
  } catch {
    return null;
  }
}

export function persistAuthToken(token: string, rememberDevice: boolean, refreshToken?: string): void {
  try {
    globalThis.sessionStorage?.removeItem(AUTH_TOKEN_KEY);
    globalThis.localStorage?.removeItem(AUTH_TOKEN_KEY);
    const target = rememberDevice ? globalThis.localStorage : globalThis.sessionStorage;
    target?.setItem(AUTH_TOKEN_KEY, token);

    if (refreshToken) {
      globalThis.sessionStorage?.removeItem(REFRESH_TOKEN_KEY);
      globalThis.localStorage?.removeItem(REFRESH_TOKEN_KEY);
      target?.setItem(REFRESH_TOKEN_KEY, refreshToken);
    }
  } catch {
    // Storage unavailable in restricted browser context.
  }
}

export function isRememberedDevice(): boolean {
  try {
    return Boolean(globalThis.localStorage?.getItem(AUTH_TOKEN_KEY));
  } catch {
    return false;
  }
}

export function clearStoredAuthToken(): void {
  try {
    globalThis.sessionStorage?.removeItem(AUTH_TOKEN_KEY);
    globalThis.localStorage?.removeItem(AUTH_TOKEN_KEY);
    globalThis.sessionStorage?.removeItem(REFRESH_TOKEN_KEY);
    globalThis.localStorage?.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    // Ignore storage access failures.
  }
}

# Waitzo Frontend

Ionic + Angular queue management and appointment platform with separate Customer and Business Admin experiences.

## Tech Stack

- **Framework**: Ionic Framework 9 + Angular 22 (Standalone Components)
- **Language**: TypeScript & SCSS
- **Realtime**: Socket.IO Client (`socket.io-client`)
- **Testing**: Vitest (unit) + Playwright (end-to-end)
- **Native Shell**: Capacitor 9

## Project Structure

- `src/app/core/auth/` — Authentication service, role guards (`customer`, `business_admin`), token utilities, and HTTP interceptor
- `src/app/pages/` — Customer PWA flows (`/customer/*`) and Business Admin dashboard pages (`/overview`, `/live-queue`, `/queue-control`, `/appointments`, etc.)
- `src/app/shared/` — Shared layout shells, `QueueStoreService`, `ApiService`, and `SocketService`
- `src/environments/` — API base URLs and auth provider configuration
- `e2e/` — Multi-viewport Playwright specs

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure API endpoint**

   Update `apiBaseUrl` in `src/environments/environment.ts` (defaults to `http://localhost:5050/api/v1`). Keep secrets out of source control.

3. **Run development server**

   ```bash
   npm start
   ```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start Angular/Ionic development server |
| `npm run build` | Production build to `www/` |
| `npm run lint` | Run ESLint (`--max-warnings 0`), e2e typecheck, and Prettier check |
| `npm run test:unit` | Run Vitest unit tests |
| `npm run test:e2e` | Run Playwright responsive E2E suite |

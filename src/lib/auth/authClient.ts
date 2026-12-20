import { createAuthClient } from 'better-auth/react';

/**
 * BetterAuth browser client. In the browser it talks to window.location.origin: next.config.ts rewrites /api/auth/* to the server, so the session cookie is first-party.
 * (Server-side rendering never calls it; NEXT_PUBLIC_APP_URL is only a fallback for module evaluation.)
 */
export const authClient = createAuthClient({
  baseURL: typeof window !== 'undefined' ? window.location.origin : (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
});

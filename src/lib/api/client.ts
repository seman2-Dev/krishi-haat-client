import { createApiClient } from './apiFetch';
import { createTokenManager } from '../auth/tokenManager';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

/** GET /api/auth/token on THIS origin (proxied to the server) with the session cookie -> a short-lived JWT, or null when signed out. */
export async function fetchSessionToken(fetchImpl: typeof fetch = fetch): Promise<string | null> {
  let res: Response;
  try {
    res = await fetchImpl('/api/auth/token', { credentials: 'include', cache: 'no-store', headers: { Accept: 'application/json' } });
  } catch {
    return null;
  }
  if (!res.ok) return null;
  try {
    const body = (await res.json()) as { token?: unknown };
    return typeof body.token === 'string' && body.token.length > 0 ? body.token : null;
  } catch {
    return null;
  }
}

export const tokenManager = createTokenManager({ fetchToken: () => fetchSessionToken() });

let unauthorizedHandler: (() => void) | undefined;
/** The AuthProvider registers what happens when the session is definitively gone. */
export const setUnauthorizedHandler = (fn: (() => void) | undefined) => { unauthorizedHandler = fn; };

export const apiFetch = createApiClient({ baseUrl: API_BASE_URL, tokens: tokenManager, onUnauthorized: () => unauthorizedHandler?.() });

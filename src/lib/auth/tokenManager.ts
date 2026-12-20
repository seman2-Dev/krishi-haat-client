/**
 * Keeps the short-lived API JWT in MEMORY ONLY (never localStorage/sessionStorage/cookies we write).
 * - cached until ~30 s before `exp`; concurrent callers share ONE in-flight request;
 * - `clear()` on logout / 401 so the next call fetches a fresh token (the BetterAuth session cookie is the long-lived credential).
 */
export interface TokenManagerOptions {
  /** Fetches a fresh JWT from the auth server (GET /api/auth/token with the session cookie). Must resolve to null when there is no session. */
  fetchToken: () => Promise<string | null>;
  now?: () => number;
  skewMs?: number;
}

export interface TokenManager {
  getToken(): Promise<string | null>;
  clear(): void;
}

/** Reads `exp` (seconds) from the JWT payload WITHOUT verifying it. Only used to decide when to refresh; the server verifies the signature. */
export function readExpiryMs(jwt: string): number | null {
  const part = jwt.split('.')[1];
  if (!part) return null;
  try {
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(atob(b64.padEnd(Math.ceil(b64.length / 4) * 4, '=')));
    return typeof json.exp === 'number' ? json.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function createTokenManager(opts: TokenManagerOptions): TokenManager {
  const now = opts.now ?? Date.now;
  const skew = opts.skewMs ?? 30_000;
  let cached: { token: string; expMs: number } | null = null;
  let inflight: Promise<string | null> | null = null;
  let generation = 0;

  return {
    async getToken() {
      if (cached && cached.expMs - skew > now()) return cached.token;
      if (inflight) return inflight;
      const gen = generation;
      inflight = (async () => {
        try {
          const token = await opts.fetchToken();
          if (!token) return null;
          const expMs = readExpiryMs(token);
          // A token without a readable exp is used once but never cached.
          if (expMs !== null && gen === generation) cached = { token, expMs };
          return token;
        } finally {
          inflight = null;
        }
      })();
      return inflight;
    },
    clear() {
      generation++;
      cached = null;
      inflight = null;
    },
  };
}

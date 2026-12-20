import type { ZodType } from 'zod';
import { ApiClientError } from './errors';
import type { TokenManager } from '../auth/tokenManager';

export interface ApiFetchOptions<T> {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  /** JSON body (never put prices, roles or payment status here: the server ignores/rejects them). */
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  /** When set, the response JSON is validated with this schema; a mismatch throws INVALID_RESPONSE instead of leaking unchecked data into the UI. */
  schema?: ZodType<T>;
  /** Send the Bearer JWT (default true). Public endpoints pass false. */
  auth?: boolean;
  signal?: AbortSignal;
  timeoutMs?: number;
}

export interface ApiClientConfig {
  baseUrl: string;
  tokens: TokenManager;
  /** Called once when the server still answers 401 after a token refresh (session is gone). Typically signs the user out. */
  onUnauthorized?: () => void;
  fetchImpl?: typeof fetch;
}

type ErrorEnvelope = { success?: boolean; error?: { code?: unknown; message?: unknown; details?: unknown } };

export function createApiClient(cfg: ApiClientConfig) {
  const doFetch = cfg.fetchImpl ?? ((...a: Parameters<typeof fetch>) => fetch(...a));
  const base = cfg.baseUrl.replace(/\/+$/, '');

  function buildUrl(path: string, query?: ApiFetchOptions<unknown>['query']): string {
    if (!path.startsWith('/')) throw new ApiClientError(0, 'BAD_REQUEST', 'API paths must start with "/"');
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(query ?? {})) if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    const s = qs.toString();
    return `${base}${path}${s ? `?${s}` : ''}`;
  }

  async function once(path: string, o: ApiFetchOptions<unknown>, token: string | null): Promise<Response> {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(new DOMException('timeout', 'TimeoutError')), o.timeoutMs ?? 15_000);
    const onAbort = () => ctrl.abort(o.signal?.reason);
    o.signal?.addEventListener('abort', onAbort, { once: true });
    try {
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (o.body !== undefined) headers['Content-Type'] = 'application/json';
      if (token) headers.Authorization = `Bearer ${token}`;
      return await doFetch(buildUrl(path, o.query), {
        method: o.method ?? 'GET', headers, body: o.body !== undefined ? JSON.stringify(o.body) : undefined, signal: ctrl.signal, cache: 'no-store',
      });
    } catch (e) {
      if ((e as { name?: string }).name === 'TimeoutError' || (ctrl.signal.reason as { name?: string } | undefined)?.name === 'TimeoutError') throw new ApiClientError(0, 'TIMEOUT', 'The request timed out');
      if (o.signal?.aborted) throw new ApiClientError(0, 'ABORTED', 'The request was cancelled');
      throw new ApiClientError(0, 'NETWORK_ERROR', 'Network request failed');
    } finally {
      clearTimeout(timeout);
      o.signal?.removeEventListener('abort', onAbort);
    }
  }

  async function toError(res: Response): Promise<ApiClientError> {
    let env: ErrorEnvelope = {};
    try { env = (await res.json()) as ErrorEnvelope; } catch { /* non-JSON error body */ }
    const code = typeof env.error?.code === 'string' ? env.error.code : res.status >= 500 ? 'SERVER_ERROR' : 'REQUEST_FAILED';
    const message = typeof env.error?.message === 'string' ? env.error.message : `Request failed (${res.status})`;
    return new ApiClientError(res.status, code, message, env.error?.details);
  }

  return async function apiFetch<T = unknown>(path: string, o: ApiFetchOptions<T> = {}): Promise<T> {
    const wantsAuth = o.auth !== false;
    let res = await once(path, o, wantsAuth ? await cfg.tokens.getToken() : null);
    if (res.status === 401 && wantsAuth) {
      // Token may have expired or been rotated: refresh exactly once, then give up and tell the app the session is gone.
      cfg.tokens.clear();
      const fresh = await cfg.tokens.getToken();
      if (fresh) res = await once(path, o, fresh);
      if (res.status === 401 || !fresh) {
        cfg.tokens.clear();
        cfg.onUnauthorized?.();
        throw new ApiClientError(401, 'UNAUTHORIZED', 'Please sign in again');
      }
    }
    if (!res.ok) throw await toError(res);
    if (res.status === 204) return undefined as T;
    let json: unknown;
    try { json = await res.json(); } catch { throw new ApiClientError(res.status, 'INVALID_RESPONSE', 'The server sent an unreadable response'); }
    if (!o.schema) return json as T;
    const parsed = o.schema.safeParse(json);
    if (!parsed.success) throw new ApiClientError(res.status, 'INVALID_RESPONSE', 'The server sent an unexpected response');
    return parsed.data;
  };
}
export type ApiFetch = ReturnType<typeof createApiClient>;

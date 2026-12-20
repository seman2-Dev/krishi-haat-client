import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { createApiClient } from '@/lib/api/apiFetch';
import { ApiClientError } from '@/lib/api/errors';

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
function setup(responses: Array<Response | Error>) {
  const queue = [...responses];
  const fetchImpl = vi.fn(async () => { const r = queue.shift(); if (!r) throw new Error('no more'); if (r instanceof Error) throw r; return r; });
  let n = 0;
  const tokens = { getToken: vi.fn(async () => `tok${++n}`), clear: vi.fn() };
  const onUnauthorized = vi.fn();
  const api = createApiClient({ baseUrl: 'http://api.test', tokens, onUnauthorized, fetchImpl: fetchImpl as unknown as typeof fetch });
  return { api, fetchImpl, tokens, onUnauthorized };
}
const headerOf = (fetchImpl: ReturnType<typeof vi.fn>, i: number) => new Headers((fetchImpl.mock.calls[i]![1] as RequestInit).headers).get('authorization');

describe('apiFetch', () => {
  it('sends the Bearer token and returns parsed JSON', async () => {
    const { api, fetchImpl } = setup([json(200, { success: true, v: 1 })]);
    expect(await api('/x')).toEqual({ success: true, v: 1 });
    expect(headerOf(fetchImpl, 0)).toBe('Bearer tok1');
  });
  it('on 401 refreshes the token ONCE and retries; success afterwards', async () => {
    const { api, tokens, onUnauthorized } = setup([json(401, { success: false, error: { code: 'UNAUTHORIZED', message: 'no' } }), json(200, { ok: 1 })]);
    expect(await api('/x')).toEqual({ ok: 1 });
    expect(tokens.clear).toHaveBeenCalledTimes(1);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });
  it('a second 401 signs out and throws an unauthorized error (no loop)', async () => {
    const e = { success: false, error: { code: 'UNAUTHORIZED', message: 'no' } };
    const { api, fetchImpl, onUnauthorized } = setup([json(401, e), json(401, e)]);
    await expect(api('/x')).rejects.toMatchObject({ isUnauthorized: true, status: 401 });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
  it('maps the server error envelope (code, message, details)', async () => {
    const { api } = setup([json(409, { success: false, error: { code: 'SOLD_OUT', message: 'Sold out', details: { availableKg: 0 } } })]);
    await expect(api('/x')).rejects.toMatchObject({ status: 409, code: 'SOLD_OUT', message: 'Sold out', details: { availableKg: 0 } });
  });
  it('maps network failures to isNetwork errors', async () => {
    const { api } = setup([new TypeError('Failed to fetch')]);
    const err = await api('/x').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiClientError);
    expect((err as ApiClientError).isNetwork).toBe(true);
  });
  it('rejects a response that does not match the zod schema (INVALID_RESPONSE)', async () => {
    const { api } = setup([json(200, { success: true, n: 'not a number' })]);
    await expect(api('/x', { schema: z.object({ n: z.number() }) })).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });
  it('does not leak raw non-JSON bodies into the error message', async () => {
    const { api } = setup([new Response('<html>stack trace secret</html>', { status: 500 })]);
    const err = (await api('/x').catch((e: unknown) => e)) as ApiClientError;
    expect(err.message).not.toContain('secret');
    expect(err.status).toBe(500);
  });
});

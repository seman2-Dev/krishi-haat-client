import { describe, expect, it, vi } from 'vitest';
import { createTokenManager, readExpiryMs } from '@/lib/auth/tokenManager';

const jwt = (expSec: number) => `h.${Buffer.from(JSON.stringify({ exp: expSec })).toString('base64url')}.s`;

describe('token manager', () => {
  it('caches the token in memory until 30s before expiry', async () => {
    let t = 1_000_000;
    const fetchToken = vi.fn().mockResolvedValue(jwt(t / 1000 + 900));
    const m = createTokenManager({ fetchToken, now: () => t });
    await m.getToken(); await m.getToken();
    expect(fetchToken).toHaveBeenCalledTimes(1);
    t += 880_000; // 20s left -> inside the 30s skew
    await m.getToken();
    expect(fetchToken).toHaveBeenCalledTimes(2);
  });
  it('shares one in-flight request between concurrent callers', async () => {
    const fetchToken = vi.fn().mockResolvedValue(jwt(9_999_999_999));
    const m = createTokenManager({ fetchToken });
    await Promise.all([m.getToken(), m.getToken(), m.getToken()]);
    expect(fetchToken).toHaveBeenCalledTimes(1);
  });
  it('clear() forces a fresh fetch and a stale in-flight result is not cached', async () => {
    let resolve!: (v: string) => void;
    const fetchToken = vi.fn().mockImplementationOnce(() => new Promise<string>((r) => { resolve = r; })).mockResolvedValue(jwt(9_999_999_999));
    const m = createTokenManager({ fetchToken });
    const first = m.getToken();
    m.clear();
    resolve(jwt(9_999_999_999));
    await first;
    await m.getToken();
    expect(fetchToken).toHaveBeenCalledTimes(2);
  });
  it('a token with no readable exp is used but never cached', async () => {
    const fetchToken = vi.fn().mockResolvedValue('opaque-token');
    const m = createTokenManager({ fetchToken });
    await m.getToken(); await m.getToken();
    expect(fetchToken).toHaveBeenCalledTimes(2);
  });
  it('readExpiryMs returns null for malformed tokens', () => {
    expect(readExpiryMs('garbage')).toBeNull();
    expect(readExpiryMs(jwt(10))).toBe(10_000);
  });
});

import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { config, middleware } from '@/middleware';

const req = (path: string, cookie?: string) => new NextRequest(`http://localhost:3000${path}`, { headers: cookie ? { cookie } : {} });

describe('middleware (optimistic gate)', () => {
  it('only matches /dashboard routes', () => expect(config.matcher).toEqual(['/dashboard/:path*']));
  it('redirects to /login?next=... when there is no session cookie', () => {
    const res = middleware(req('/dashboard/user?tab=1'));
    expect(res.status).toBe(307);
    const loc = new URL(res.headers.get('location')!);
    expect(loc.pathname).toBe('/login');
    expect(loc.searchParams.get('next')).toBe('/dashboard/user?tab=1');
  });
  it.each(['better-auth.session_token=abc', '__Secure-better-auth.session_token=abc'])('lets a request with cookie %s through', (c) => {
    expect(middleware(req('/dashboard/admin', c)).headers.get('location')).toBeNull();
  });
  it('redirects to the host the browser used, not req.url\'s host (cookie-safe)', () => {
    const r = new NextRequest('http://localhost:3101/dashboard/user', { headers: { host: '127.0.0.1:3101' } });
    expect(new URL(middleware(r).headers.get('location')!).host).toBe('127.0.0.1:3101');
    const f = new NextRequest('http://internal:3000/dashboard/user', { headers: { 'x-forwarded-host': 'krishihaat.example', 'x-forwarded-proto': 'https' } });
    expect(new URL(middleware(f).headers.get('location')!).origin).toBe('https://krishihaat.example');
  });
  it('falls back to req.url for a malformed Host header', () => {
    const r = new NextRequest('http://localhost:3000/dashboard/user', { headers: { host: 'evil host/x' } });
    expect(new URL(middleware(r).headers.get('location')!).host).toBe('localhost:3000');
  });
  it('ignores unrelated cookies', () => {
    expect(middleware(req('/dashboard/admin', 'foo=bar')).status).toBe(307);
  });
});

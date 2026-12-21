import { NextResponse, type NextRequest } from 'next/server';
import { loginUrlFor } from '@/lib/auth/safeNext';

/** BetterAuth session cookie names (the `__Secure-` form is used over HTTPS in production). */
export const SESSION_COOKIES = ['better-auth.session_token', '__Secure-better-auth.session_token'] as const;

/**
 * OPTIMISTIC check only: no cookie -> redirect to /login before any private HTML is rendered.
 * A cookie's presence proves nothing; AuthGuard + the server's per-request checks are the real enforcement.
 */
export function middleware(req: NextRequest) {
  const has = SESSION_COOKIES.some((n) => req.cookies.has(n));
  if (has) return NextResponse.next();
  const { pathname, search } = req.nextUrl;
  // Build the redirect from the Host the BROWSER used (x-forwarded-host on Vercel/proxies, else Host). `req.url` can carry another host
  // (e.g. localhost vs 127.0.0.1 behind `next start -H`), and a cross-host redirect would drop the first-party session cookie.
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  const proto = (req.headers.get('x-forwarded-proto') ?? req.nextUrl.protocol.replace(':', '')).split(',')[0]!.trim();
  const base = host && /^[A-Za-z0-9.\-:[\]]+$/.test(host) ? `${proto}://${host}` : req.url;
  return NextResponse.redirect(new URL(loginUrlFor(`${pathname}${search}`), base));
}

export const config = { matcher: ['/dashboard/:path*'] };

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
  return NextResponse.redirect(new URL(loginUrlFor(`${pathname}${search}`), req.url));
}

export const config = { matcher: ['/dashboard/:path*'] };

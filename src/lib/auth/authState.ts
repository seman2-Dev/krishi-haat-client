import type { CurrentUser } from '../schemas/user';

export type AuthStatus = 'loading' | 'anonymous' | 'authenticated' | 'error';
export interface AuthSnapshot { status: AuthStatus; user: CurrentUser | null }

export interface AuthInputs {
  session: { isPending: boolean; hasSession: boolean; failed: boolean };
  /** State of GET /api/users/me for the current session. */
  me: { state: 'idle' | 'loading' | 'ok' | 'unauthorized' | 'failed'; user: CurrentUser | null };
}

/**
 * Pure decision table. The rule that protects reload on private routes (R-12): while ANYTHING is still loading the answer is `loading`,
 * never `anonymous`. `anonymous` is returned only after the session endpoint definitively said "no session" (or /users/me said 401).
 * A network/server failure is `error` (retry UI), never a redirect to login.
 */
export function deriveAuthState({ session, me }: AuthInputs): AuthSnapshot {
  if (session.isPending) return { status: 'loading', user: null };
  if (session.failed) return { status: 'error', user: null };
  if (!session.hasSession) return { status: 'anonymous', user: null };
  if (me.state === 'unauthorized') return { status: 'anonymous', user: null };
  if (me.state === 'ok' && me.user) return { status: 'authenticated', user: me.user };
  if (me.state === 'failed') return { status: 'error', user: null };
  return { status: 'loading', user: null };
}

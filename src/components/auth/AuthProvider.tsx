'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { apiFetch, setUnauthorizedHandler, tokenManager } from '@/lib/api/client';
import { ApiClientError } from '@/lib/api/errors';
import { authClient } from '@/lib/auth/authClient';
import { deriveAuthState, type AuthSnapshot } from '@/lib/auth/authState';
import { meResponseSchema, type CurrentUser } from '@/lib/schemas/user';

export interface AuthContextValue extends AuthSnapshot {
  /** Re-reads the session and /users/me (used by the error state's Retry button and after profile edits). */
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = authClient.useSession();
  const sessionUserId = session.data?.user?.id ?? null;
  const [me, setMe] = useState<{ state: 'idle' | 'loading' | 'ok' | 'unauthorized' | 'failed'; user: CurrentUser | null }>({ state: 'idle', user: null });
  const requestSeq = useRef(0);

  const loadMe = useCallback(async () => {
    const seq = ++requestSeq.current;
    setMe((m) => ({ state: 'loading', user: m.user }));
    try {
      const r = await apiFetch('/api/users/me', { schema: meResponseSchema });
      if (seq === requestSeq.current) setMe({ state: 'ok', user: r.user });
    } catch (e) {
      if (seq !== requestSeq.current) return;
      setMe({ state: e instanceof ApiClientError && e.isUnauthorized ? 'unauthorized' : 'failed', user: null });
    }
  }, []);

  useEffect(() => {
    if (!sessionUserId) { requestSeq.current++; setMe({ state: 'idle', user: null }); return; }
    void loadMe();
  }, [sessionUserId, loadMe]);

  const signOut = useCallback(async () => {
    tokenManager.clear();
    try { await authClient.signOut(); } finally { requestSeq.current++; setMe({ state: 'idle', user: null }); }
  }, []);

  useEffect(() => {
    // The server still said 401 after a token refresh: the session is gone, so end it locally too.
    setUnauthorizedHandler(() => { void signOut(); });
    return () => setUnauthorizedHandler(undefined);
  }, [signOut]);

  const refresh = useCallback(async () => {
    await session.refetch?.();
    if (sessionUserId) await loadMe();
  }, [session, sessionUserId, loadMe]);

  const snapshot = deriveAuthState({
    session: { isPending: session.isPending, hasSession: Boolean(sessionUserId), failed: Boolean(session.error) },
    me,
  });
  const value = useMemo<AuthContextValue>(() => ({ ...snapshot, refresh, signOut }), [snapshot.status, snapshot.user, refresh, signOut]); // eslint-disable-line react-hooks/exhaustive-deps
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
export { AuthContext };

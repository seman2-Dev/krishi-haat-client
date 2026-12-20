import { describe, expect, it } from 'vitest';
import { deriveAuthState } from '@/lib/auth/authState';

const user = { id: '1', name: 'A', email: 'a@x.io', role: 'user' as const, isVerified: false };
const ok = { isPending: false, hasSession: true, failed: false };

describe('deriveAuthState', () => {
  it('is loading while the session is pending (never anonymous)', () => {
    expect(deriveAuthState({ session: { isPending: true, hasSession: false, failed: false }, me: { state: 'idle', user: null } }).status).toBe('loading');
  });
  it('is loading while /users/me has not answered yet', () => {
    expect(deriveAuthState({ session: ok, me: { state: 'loading', user: null } }).status).toBe('loading');
    expect(deriveAuthState({ session: ok, me: { state: 'idle', user: null } }).status).toBe('loading');
  });
  it('is anonymous only on a definitive no-session or 401', () => {
    expect(deriveAuthState({ session: { isPending: false, hasSession: false, failed: false }, me: { state: 'idle', user: null } }).status).toBe('anonymous');
    expect(deriveAuthState({ session: ok, me: { state: 'unauthorized', user: null } }).status).toBe('anonymous');
  });
  it('is error (not anonymous) when the session or /users/me call fails', () => {
    expect(deriveAuthState({ session: { isPending: false, hasSession: false, failed: true }, me: { state: 'idle', user: null } }).status).toBe('error');
    expect(deriveAuthState({ session: ok, me: { state: 'failed', user: null } }).status).toBe('error');
  });
  it('is authenticated with the user from /users/me', () => {
    expect(deriveAuthState({ session: ok, me: { state: 'ok', user } })).toEqual({ status: 'authenticated', user });
  });
});

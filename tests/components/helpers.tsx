import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { AuthContext, type AuthContextValue } from '@/components/auth/AuthProvider';
import type { CurrentUser } from '@/lib/schemas/user';

export const makeUser = (over: Partial<CurrentUser> = {}): CurrentUser => ({ id: 'u1', name: 'Rahim Uddin', email: 'rahim@example.com', role: 'user', isVerified: false, ...over });

export function renderWithAuth(ui: ReactElement, ctx: Partial<AuthContextValue> & { status: AuthContextValue['status'] }) {
  const value: AuthContextValue = { user: null, refresh: async () => {}, signOut: async () => {}, ...ctx };
  return render(<AuthContext.Provider value={value}>{ui}</AuthContext.Provider>);
}

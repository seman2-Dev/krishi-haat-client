import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { makeUser, renderWithAuth } from './helpers';

const replace = vi.fn();
let path = '/dashboard/user';
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }), usePathname: () => path }));

describe('AuthGuard', () => {
  beforeEach(() => { replace.mockClear(); path = '/dashboard/user'; });

  it('does NOT redirect while auth is loading (reload on a private route, R-12)', () => {
    renderWithAuth(<AuthGuard allow={['user']}><p>secret</p></AuthGuard>, { status: 'loading' });
    expect(replace).not.toHaveBeenCalled();
    expect(screen.queryByText('secret')).toBeNull();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
  it('redirects an anonymous visitor to /login with a sanitised next parameter', () => {
    path = '/dashboard/user';
    renderWithAuth(<AuthGuard allow={['user']}><p>secret</p></AuthGuard>, { status: 'anonymous' });
    expect(replace).toHaveBeenCalledWith('/login?next=%2Fdashboard%2Fuser');
    expect(screen.queryByText('secret')).toBeNull();
  });
  it('renders children for an allowed role', () => {
    renderWithAuth(<AuthGuard allow={['user']}><p>secret</p></AuthGuard>, { status: 'authenticated', user: makeUser() });
    expect(screen.getByText('secret')).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });
  it('sends a wrong-role user to THEIR OWN dashboard and never shows the content', () => {
    renderWithAuth(<AuthGuard allow={['admin']}><p>secret</p></AuthGuard>, { status: 'authenticated', user: makeUser({ role: 'operator' }) });
    expect(replace).toHaveBeenCalledWith('/dashboard/operator');
    expect(screen.queryByText('secret')).toBeNull();
  });
  it('shows an error with Retry on a server/network failure and does NOT redirect', async () => {
    const refresh = vi.fn(async () => {});
    renderWithAuth(<AuthGuard allow={['user']}><p>secret</p></AuthGuard>, { status: 'error', refresh });
    expect(replace).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(refresh).toHaveBeenCalled();
  });
});

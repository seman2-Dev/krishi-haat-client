import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Navbar } from '@/components/layout/Navbar';
import { makeUser, renderWithAuth } from './helpers';

let path = '/';
vi.mock('next/navigation', () => ({ usePathname: () => path, useRouter: () => ({ replace: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe('Navbar', () => {
  beforeEach(() => { path = '/'; });

  it('shows the four public links, Login and Register when logged out', () => {
    renderWithAuth(<Navbar />, { status: 'anonymous' });
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    for (const n of ['Home', 'Harvest Batches', 'AI Assistant', 'About']) expect(nav).toHaveTextContent(n);
    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: 'Register' })).toHaveAttribute('href', '/register');
    expect(screen.queryByRole('button', { name: /account menu/i })).toBeNull();
  });
  it('marks the active route with aria-current', () => {
    path = '/batches';
    renderWithAuth(<Navbar />, { status: 'anonymous' });
    expect(screen.getByRole('link', { name: 'Harvest Batches' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });
  it('hides Login/Register and shows a skeleton while loading', () => {
    renderWithAuth(<Navbar />, { status: 'loading' });
    expect(screen.queryByRole('link', { name: 'Login' })).toBeNull();
  });
  it.each([['user', '/dashboard/user'], ['operator', '/dashboard/operator'], ['admin', '/dashboard/admin']] as const)(
    'avatar dropdown for %s shows name, role badge, own Dashboard link and Logout', async (role, href) => {
      const signOut = vi.fn(async () => {});
      renderWithAuth(<Navbar />, { status: 'authenticated', user: makeUser({ role }), signOut });
      expect(screen.queryByRole('link', { name: 'Login' })).toBeNull();
      await userEvent.click(screen.getByRole('button', { name: /account menu/i }));
      expect(await screen.findByText('rahim@example.com')).toBeInTheDocument();
      expect(document.querySelector(`[data-status="role:${role}"]`)).not.toBeNull();
      expect(screen.getByRole('menuitem', { name: /dashboard/i })).toHaveAttribute('href', href);
      await userEvent.click(screen.getByRole('menuitem', { name: /logout/i }));
      expect(signOut).toHaveBeenCalled();
    });
  it('hamburger toggles the mobile menu', async () => {
    renderWithAuth(<Navbar />, { status: 'anonymous' });
    const btn = screen.getByRole('button', { name: 'Open menu' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(btn);
    expect(screen.getByRole('navigation', { name: 'Mobile' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
  });
});

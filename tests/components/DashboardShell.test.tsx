import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { DASHBOARD_NAV } from '@/lib/constants/nav';
import { makeUser, renderWithAuth } from './helpers';

vi.mock('next/navigation', () => ({ usePathname: () => '/dashboard/user', useRouter: () => ({ replace: vi.fn() }) }));

describe('DashboardShell', () => {
  it('renders role-aware nav; unbuilt pages are disabled with a Soon marker and are not links', () => {
    renderWithAuth(<DashboardShell role="user"><p>content</p></DashboardShell>, { status: 'authenticated', user: makeUser() });
    const aside = screen.getByRole('complementary', { name: 'Dashboard sidebar' });
    expect(aside.querySelector('a[aria-current="page"]')).toHaveTextContent('Overview');
    const disabled = aside.querySelectorAll('[aria-disabled="true"]');
    expect(disabled.length).toBe(DASHBOARD_NAV.user.filter((i) => !i.built).length);
    expect(aside.querySelector('a[href="/dashboard/user/orders"]')).toBeNull();
    expect(screen.getByText('content')).toBeInTheDocument();
  });
  it('each role has an Overview that exists and shows its own items', () => {
    for (const r of ['user', 'operator', 'admin'] as const) expect(DASHBOARD_NAV[r][0]).toMatchObject({ href: `/dashboard/${r}`, built: true });
  });
  it('sidebar collapses and expands', async () => {
    renderWithAuth(<DashboardShell role="admin"><p>x</p></DashboardShell>, { status: 'authenticated', user: makeUser({ role: 'admin' }) });
    await userEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('mobile drawer opens and closes', async () => {
    renderWithAuth(<DashboardShell role="operator"><p>x</p></DashboardShell>, { status: 'authenticated', user: makeUser({ role: 'operator' }) });
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.getByRole('dialog', { name: 'Dashboard menu' })).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Close menu' })[0]!);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

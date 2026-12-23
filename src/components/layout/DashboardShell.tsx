'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, CreditCard, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen, Plus, ShoppingBag, Sprout, User, Users, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import type { Role } from '@/lib/auth/roles';
import { DASHBOARD_NAV } from '@/lib/constants/nav';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';
import { PageTransition } from '@/components/common/PageTransition';

const ICONS: Record<string, typeof User> = { layout: LayoutDashboard, bag: ShoppingBag, card: CreditCard, user: User, sprout: Sprout, plus: Plus, users: Users };

function NavList({ role, collapsed, onNavigate }: { role: Role; collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-1" aria-label={`${role} navigation`}>
      {DASHBOARD_NAV[role].map((item) => {
        const Icon = ICONS[item.icon] ?? LayoutDashboard;
        const active = pathname === item.href;
        if (!item.built) {
          return (
            <li key={item.href}>
              <span aria-disabled="true" title="Coming in a later phase" className="flex cursor-not-allowed items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold text-ink-muted opacity-70">
                <Icon aria-hidden className="size-5 shrink-0" />
                {collapsed ? <span className="sr-only">{item.label} (coming soon)</span> : <><span className="flex-1">{item.label}</span><span className="rounded-full bg-cream-200 px-2 py-0.5 text-[11px] font-bold">Soon</span></>}
              </span>
            </li>
          );
        }
        return (
          <li key={item.href}>
            <Link href={item.href} onClick={onNavigate} aria-current={active ? 'page' : undefined} title={collapsed ? item.label : undefined}
              className={cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors', active ? 'bg-olive-100 text-forest-900' : 'text-cream-200 hover:bg-forest-800 hover:text-cream-50')}>
              <Icon aria-hidden className="size-5 shrink-0" />
              {collapsed ? <span className="sr-only">{item.label}</span> : item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function DashboardShell({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);

  return (
    <div className="flex min-h-screen bg-background" data-testid="dashboard-shell">
      <aside aria-label="Dashboard sidebar" className={cn('sticky top-0 hidden h-screen shrink-0 flex-col border-r border-forest-800 bg-forest-900 p-3 text-cream-50 transition-[width] md:flex', collapsed ? 'w-[4.5rem]' : 'w-64')}>
        <div className="mb-4 flex h-12 items-center px-1">{collapsed ? <Link href="/" aria-label="KrishiHaat home" className="font-display text-xl font-bold text-cream-50">K</Link> : <Logo inverted />}</div>
        <NavList role={role} collapsed={collapsed} />
        <Button variant="ghost" size="sm" className="mt-auto justify-start text-cream-200 hover:bg-forest-800 hover:text-cream-50" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-pressed={collapsed}>
          {collapsed ? <PanelLeftOpen aria-hidden /> : <><PanelLeftClose aria-hidden />Collapse</>}
        </Button>
      </aside>

      {drawer ? (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
          <button className="absolute inset-0 bg-ink/50" aria-label="Close menu" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-forest-900 p-4 text-cream-50 shadow-pop">
            <div className="mb-4 flex items-center justify-between"><Logo inverted /><Button variant="ghost" size="icon" className="text-cream-50 hover:bg-forest-800 hover:text-cream-50" aria-label="Close menu" onClick={() => setDrawer(false)}><X aria-hidden /></Button></div>
            <NavList role={role} collapsed={false} onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-cream-200 bg-cream-50/95 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" onClick={() => setDrawer(true)}><Menu aria-hidden /></Button>
            <span className="whitespace-nowrap font-display text-base font-semibold capitalize sm:text-lg">{role} dashboard</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden size-9 place-items-center rounded-full text-ink-muted sm:grid" aria-hidden><Bell className="size-5" /></span>
            {user ? <><span className="hidden max-w-40 truncate text-sm font-semibold sm:inline">{user.name}</span><StatusBadge kind="role" value={user.role} className="hidden sm:inline-flex" /></> : null}
            <Button asChild variant="outline" size="sm"><Link href="/">Back to site</Link></Button>
          </div>
        </header>
        <main id="main" className="flex-1 bg-[radial-gradient(ellipse_at_top_right,_var(--color-cream-100),_transparent_42%)] p-4 sm:p-7 lg:p-9"><PageTransition>{children}</PageTransition></main>
      </div>
    </div>
  );
}

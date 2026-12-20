'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as Dropdown from '@radix-ui/react-dropdown-menu';
import { ChevronDown, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth/AuthProvider';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { dashboardPathFor } from '@/lib/auth/roles';
import { PUBLIC_NAV } from '@/lib/constants/nav';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';

const isActive = (pathname: string, href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));

function UserMenu() {
  const { user, signOut } = useAuth();
  if (!user) return null;
  const initial = user.name.trim().charAt(0).toUpperCase() || '?';
  return (
    <Dropdown.Root>
      <Dropdown.Trigger className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 hover:bg-muted" aria-label="Account menu">
        <span className="grid size-8 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground" aria-hidden>{initial}</span>
        <span className="hidden max-w-32 truncate text-sm font-semibold sm:inline">{user.name}</span>
        <ChevronDown aria-hidden className="size-4" />
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content align="end" sideOffset={8} className="z-50 w-64 rounded-lg border border-border bg-surface p-2 shadow-pop">
          <div className="px-3 py-2">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            <StatusBadge kind="role" value={user.role} className="mt-2" />
          </div>
          <Dropdown.Separator className="my-1 h-px bg-border" />
          <Dropdown.Item asChild>
            <Link href={dashboardPathFor(user.role)} className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-muted"><LayoutDashboard aria-hidden className="size-4" />Dashboard</Link>
          </Dropdown.Item>
          <Dropdown.Item
            className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-muted"
            onSelect={() => { void signOut().then(() => toast.success('You have been logged out.')); }}
          ><LogOut aria-hidden className="size-4" />Logout</Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { status, user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur" data-testid="site-navbar">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {PUBLIC_NAV.map((l) => (
            <Link key={l.href} href={l.href} aria-current={isActive(pathname, l.href) ? 'page' : undefined}
              className={cn('rounded-md px-3 py-2 text-sm font-semibold hover:bg-muted', isActive(pathname, l.href) ? 'bg-secondary text-forest-800' : 'text-foreground')}>{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {status === 'loading' ? <Skeleton className="h-10 w-28" /> : null}
          {status === 'authenticated' && user ? <UserMenu /> : null}
          {status === 'anonymous' || status === 'error' ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Button asChild variant="ghost" size="sm"><Link href="/login">Login</Link></Button>
              <Button asChild size="sm"><Link href="/register">Register</Link></Button>
            </div>
          ) : null}
          <Button variant="ghost" size="icon" className="md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </Button>
        </div>
      </div>
      {open ? (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-border bg-background md:hidden">
          <ul className="container-page flex flex-col gap-1 py-3">
            {PUBLIC_NAV.map((l) => (
              <li key={l.href}><Link href={l.href} onClick={() => setOpen(false)} aria-current={isActive(pathname, l.href) ? 'page' : undefined}
                className={cn('block rounded-md px-3 py-3 font-semibold', isActive(pathname, l.href) ? 'bg-secondary text-forest-800' : 'hover:bg-muted')}>{l.label}</Link></li>
            ))}
            {status === 'anonymous' || status === 'error' ? (
              <li className="mt-2 flex gap-2">
                <Button asChild variant="outline" className="flex-1"><Link href="/login" onClick={() => setOpen(false)}>Login</Link></Button>
                <Button asChild className="flex-1"><Link href="/register" onClick={() => setOpen(false)}>Register</Link></Button>
              </li>
            ) : null}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

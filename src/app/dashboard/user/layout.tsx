import type { ReactNode } from 'react';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { DashboardShell } from '@/components/layout/DashboardShell';

export default function UserLayout({ children }: { children: ReactNode }) {
  return <AuthGuard allow={['user']}><DashboardShell role="user">{children}</DashboardShell></AuthGuard>;
}

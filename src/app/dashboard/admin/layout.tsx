import type { ReactNode } from 'react';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { DashboardShell } from '@/components/layout/DashboardShell';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AuthGuard allow={['admin']}><DashboardShell role="admin">{children}</DashboardShell></AuthGuard>;
}

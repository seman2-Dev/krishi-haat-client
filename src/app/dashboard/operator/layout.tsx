import type { ReactNode } from 'react';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { DashboardShell } from '@/components/layout/DashboardShell';

export default function OperatorLayout({ children }: { children: ReactNode }) {
  return <AuthGuard allow={['operator']}><DashboardShell role="operator">{children}</DashboardShell></AuthGuard>;
}

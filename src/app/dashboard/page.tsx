'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { useAuth } from '@/components/auth/AuthProvider';
import { dashboardPathFor } from '@/lib/auth/roles';

function Redirector() {
  const { user } = useAuth();
  const router = useRouter();
  useEffect(() => { if (user) router.replace(dashboardPathFor(user.role)); }, [user, router]);
  return null;
}

/** /dashboard sends each signed-in role to its own dashboard. */
export default function DashboardIndex() {
  return <AuthGuard><Redirector /></AuthGuard>;
}

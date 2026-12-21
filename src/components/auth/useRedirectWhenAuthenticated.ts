'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { dashboardPathFor } from '@/lib/auth/roles';
import { safeNext } from '@/lib/auth/safeNext';
import { useAuth } from './AuthProvider';

/** Once the server-confirmed user is known, leave /login or /register: to the sanitised `next` if present, else the role's dashboard. */
export function useRedirectWhenAuthenticated() {
  const { status, user } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next');
  useEffect(() => {
    if (status !== 'authenticated' || !user) return;
    const target = next ? safeNext(next, dashboardPathFor(user.role)) : dashboardPathFor(user.role);
    router.replace(target);
  }, [status, user, next, router]);
  return status;
}

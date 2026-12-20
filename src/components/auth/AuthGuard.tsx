'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { dashboardPathFor, type Role } from '@/lib/auth/roles';
import { loginUrlFor } from '@/lib/auth/safeNext';
import { useAuth } from './AuthProvider';

function GuardSkeleton() {
  return (
    <div role="status" aria-label="Loading your account" className="space-y-4 p-6">
      <Skeleton className="h-8 w-56" /><Skeleton className="h-32 w-full" /><Skeleton className="h-32 w-full" />
    </div>
  );
}

/**
 * Route guard. Hard rules (R-12 / ARCHITECTURE section 4):
 *  - never redirects while auth is still loading (a reload on a private route must not bounce to /login);
 *  - redirects to /login?next=... ONLY after the server definitively said "no session";
 *  - a network/server failure shows an error with Retry, never a redirect;
 *  - a signed-in user with the wrong role is sent to THEIR OWN dashboard.
 */
export function AuthGuard({ allow, children }: { allow?: readonly Role[]; children: ReactNode }) {
  const { status, user, refresh } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const wrongRole = status === 'authenticated' && !!user && !!allow && !allow.includes(user.role);

  useEffect(() => {
    if (status === 'anonymous') router.replace(loginUrlFor(pathname));
    else if (wrongRole && user) router.replace(dashboardPathFor(user.role));
  }, [status, wrongRole, user, pathname, router]);

  if (status === 'loading' || status === 'anonymous' || wrongRole) return <GuardSkeleton />;
  if (status === 'error') {
    return <div className="p-6"><ErrorState title="We could not check your session" message="The server could not be reached. Your session is still safe; please try again." onRetry={() => { void refresh(); }} /></div>;
  }
  return <>{children}</>;
}

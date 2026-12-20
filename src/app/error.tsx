'use client';

import { ErrorState } from '@/components/common/ErrorState';

/** Route-level error boundary. Never prints the error message or stack to the visitor. */
export default function RouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="container-page py-16"><ErrorState message="An unexpected error occurred. Please try again." onRetry={reset} /></div>;
}

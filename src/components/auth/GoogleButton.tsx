'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth/authClient';
import { safeNext } from '@/lib/auth/safeNext';

/**
 * Starts the Google OAuth redirect via BetterAuth. UNVERIFIED end to end: it needs the server's Google credentials and a real Google consent screen.
 * If the server has no Google provider configured the call fails and the user sees a clear message.
 */
export function GoogleButton({ label }: { label: string }) {
  const [busy, setBusy] = useState(false);
  const next = useSearchParams().get('next');
  async function go() {
    setBusy(true);
    try {
      const res = await authClient.signIn.social({ provider: 'google', callbackURL: `${window.location.origin}${safeNext(next, '/dashboard')}` });
      if (res?.error) throw new Error(res.error.message);
    } catch {
      toast.error('Google sign-in is not available right now. Please use your email and password.');
      setBusy(false);
    }
  }
  return (
    <Button type="button" variant="outline" className="w-full" loading={busy} onClick={() => { void go(); }}>
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9Z" /><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.100A12 12 0 0 0 12 24Z" /><path fill="#FBBC05" d="M5.300 14.300a7.200 7.200 0 0 1 0-4.600V6.600H1.300a12 12 0 0 0 0 10.800l4-3.100Z" /><path fill="#EA4335" d="M12 4.800c1.800 0 3.300.6 4.600 1.800l3.400-3.400A12 12 0 0 0 1.300 6.600l4 3.100c.9-2.800 3.600-4.900 6.700-4.900Z" /></svg>
      {label}
    </Button>
  );
}

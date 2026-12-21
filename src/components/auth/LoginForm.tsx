'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { AuthCard } from '@/components/auth/AuthCard';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { useRedirectWhenAuthenticated } from '@/components/auth/useRedirectWhenAuthenticated';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth/authClient';
import { loginSchema, type LoginValues } from '@/lib/schemas/authForms';

/** Maps a BetterAuth failure to text a buyer can act on (no raw server messages). */
export function loginErrorMessage(status?: number): string {
  if (status === 429) return 'Too many attempts. Please wait a minute and try again.';
  if (status === 401 || status === 400 || status === 403) return 'Incorrect email or password.';
  if (status && status >= 500) return 'Something went wrong on our side. Please try again.';
  return 'We could not sign you in. Check your connection and try again.';
}

export function LoginForm() {
  useRedirectWhenAuthenticated();
  const next = useSearchParams().get('next');
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  async function onSubmit(v: LoginValues) {
    if (submitting) return; // duplicate-submission guard
    setSubmitting(true);
    try {
      const res = await authClient.signIn.email({ email: v.email.trim().toLowerCase(), password: v.password });
      if (res.error) { toast.error(loginErrorMessage(res.error.status)); return; }
      toast.success('Welcome back! Signing you in...');
      // Navigation happens in useRedirectWhenAuthenticated once /api/users/me confirms the user.
    } catch {
      toast.error(loginErrorMessage());
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard title="Welcome back" subtitle="Log in to pre-order fresh harvests or manage your farm." footer={<>New to KrishiHaat? <Link className="font-semibold text-primary underline" href={next ? `/register?next=${encodeURIComponent(next)}` : '/register'}>Create an account</Link></>}>
      <form onSubmit={(e) => { void handleSubmit(onSubmit)(e); }} noValidate className="space-y-4" aria-label="Login form">
        <Field id="email" label="Email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-error' : undefined} {...register('email')} />
        </Field>
        <Field id="password" label="Password" error={errors.password?.message}>
          <Input id="password" type="password" autoComplete="current-password" aria-invalid={!!errors.password} aria-describedby={errors.password ? 'password-error' : undefined} {...register('password')} />
        </Field>
        <Button type="submit" className="w-full" size="lg" loading={submitting}>Log in</Button>
      </form>
      <div className="flex items-center gap-3 text-sm text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
      <GoogleButton label="Continue with Google" />
    </AuthCard>
  );
}

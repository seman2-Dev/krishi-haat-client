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
import { Field, Input, Select } from '@/components/ui/input';
import { authClient } from '@/lib/auth/authClient';
import { DISTRICTS } from '@/lib/constants/geo';
import { registerSchema, toSignUpBody, type RegisterValues } from '@/lib/schemas/authForms';

/** BetterAuth sign-up failures -> friendly text. The server's own validation message is shown for 400s because it is user-safe ("password: ..."). */
export function registerErrorMessage(e: { status?: number; code?: string; message?: string }): string {
  const code = (e.code ?? '').toUpperCase();
  if (code.includes('USER_ALREADY_EXISTS') || code.includes('EXISTS')) return 'An account with this email already exists. Try logging in instead.';
  if (e.status === 429) return 'Too many attempts. Please wait a minute and try again.';
  if (e.status === 400 && e.message) return e.message.length < 200 ? e.message : 'Please check the form and try again.';
  if (e.status && e.status >= 500) return 'Something went wrong on our side. Please try again.';
  return 'We could not create your account. Please try again.';
}

export function RegisterForm() {
  useRedirectWhenAuthenticated();
  const next = useSearchParams().get('next');
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'user', name: '', email: '', phone: '', district: '', password: '', confirmPassword: '', farmName: '', address: '' },
  });
  const role = watch('role');

  async function onSubmit(v: RegisterValues) {
    if (submitting) return;
    setSubmitting(true);
    try {
      // The BetterAuth client types only know the base fields; the server's additional fields (phone, district, role, farmName) are sent as-is.
      const res = await authClient.signUp.email(toSignUpBody(v) as unknown as Parameters<typeof authClient.signUp.email>[0]);
      if (res.error) { toast.error(registerErrorMessage(res.error)); return; }
      toast.success('Account created! Welcome to KrishiHaat.');
    } catch {
      toast.error('We could not create your account. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }
  const d = (k: keyof RegisterValues) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-error` : undefined });

  return (
    <AuthCard title="Create your account" subtitle="Buy fresh harvests, or sell yours as a farmer." footer={<>Already registered? <Link className="font-semibold text-primary underline" href={next ? `/login?next=${encodeURIComponent(next)}` : '/login'}>Log in</Link></>}>
      <form onSubmit={(e) => { void handleSubmit(onSubmit)(e); }} noValidate className="space-y-4" aria-label="Registration form">
        <fieldset className="grid grid-cols-2 gap-2" aria-label="Account type">
          {([['user', 'I want to buy'], ['operator', 'I am a farmer']] as const).map(([v, l]) => (
            <label key={v} className={`flex cursor-pointer items-center justify-center rounded-md border px-3 py-3 text-sm font-semibold ${role === v ? 'border-primary bg-secondary text-forest-800' : 'border-border bg-surface'}`}>
              <input type="radio" value={v} className="sr-only" {...register('role')} />{l}
            </label>
          ))}
        </fieldset>
        <Field id="name" label="Full name" error={errors.name?.message}><Input id="name" autoComplete="name" {...d('name')} {...register('name')} /></Field>
        <Field id="email" label="Email" error={errors.email?.message}><Input id="email" type="email" autoComplete="email" {...d('email')} {...register('email')} /></Field>
        <Field id="phone" label="Mobile number" hint="Bangladesh mobile, e.g. 01712345678" error={errors.phone?.message}><Input id="phone" type="tel" autoComplete="tel" inputMode="tel" {...d('phone')} {...register('phone')} /></Field>
        <Field id="district" label="District" error={errors.district?.message}>
          <Select id="district" {...d('district')} {...register('district')}><option value="">Select your district</option>{DISTRICTS.map((x) => <option key={x} value={x}>{x}</option>)}</Select>
        </Field>
        {role === 'operator' ? <Field id="farmName" label="Farm name" error={errors.farmName?.message}><Input id="farmName" {...d('farmName')} {...register('farmName')} /></Field> : null}
        <Field id="address" label="Address (optional)" error={errors.address?.message}><Input id="address" autoComplete="street-address" {...d('address')} {...register('address')} /></Field>
        <Field id="password" label="Password" hint="At least 6 characters with an uppercase and a lowercase letter" error={errors.password?.message}><Input id="password" type="password" autoComplete="new-password" {...d('password')} {...register('password')} /></Field>
        <Field id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.message}><Input id="confirmPassword" type="password" autoComplete="new-password" {...d('confirmPassword')} {...register('confirmPassword')} /></Field>
        <Button type="submit" className="w-full" size="lg" loading={submitting}>Create account</Button>
      </form>
      <div className="flex items-center gap-3 text-sm text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
      <GoogleButton label="Sign up with Google" />
    </AuthCard>
  );
}

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, Input, Select } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { loginUrlFor } from '@/lib/auth/safeNext';
import { DISTRICTS } from '@/lib/constants/geo';
import { formatBdt, formatKg } from '@/lib/format';
import { BLOCK_REASON_TEXT, estimateOrder } from '@/lib/order/estimate';
import type { Batch } from '@/lib/schemas/batch';
import { makeOrderFormSchema, type OrderFormValues } from '@/lib/schemas/orderForm';

function Summary({ b }: { b: Batch }) {
  return (
    <dl className="grid grid-cols-2 gap-2 text-sm">
      <dt className="text-muted-foreground">Unit price</dt><dd className="text-right font-semibold">{formatBdt(b.pricePerKg)} /kg</dd>
      <dt className="text-muted-foreground">Minimum order</dt><dd className="text-right font-semibold">{formatKg(b.minOrderKg)}</dd>
      <dt className="text-muted-foreground">Available</dt><dd className="text-right font-semibold">{formatKg(b.availableKg)}</dd>
      <dt className="text-muted-foreground">Delivery charge</dt><dd className="text-right font-semibold">{formatBdt(b.deliveryCharge)}</dd>
    </dl>
  );
}

function BuyerForm({ b }: { b: Batch }) {
  const { user } = useAuth();
  const schema = useMemo(() => makeOrderFormSchema(b), [b]);
  const { register, watch, formState: { errors } } = useForm<OrderFormValues>({
    resolver: zodResolver(schema), mode: 'onChange',
    defaultValues: { phone: user?.phone ?? '', deliveryDistrict: user?.district ?? '', deliveryAddress: user?.address ?? '', quantityKg: String(b.minOrderKg) },
  });
  const est = estimateOrder(b, watch('quantityKg') ?? '');
  const d = (k: keyof OrderFormValues) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-error` : undefined });
  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate className="space-y-4" aria-label="Pre-order form">
      <Field id="orderName" label="Name"><Input id="orderName" value={user?.name ?? ''} readOnly aria-readonly /></Field>
      <Field id="orderEmail" label="Email"><Input id="orderEmail" value={user?.email ?? ''} readOnly aria-readonly /></Field>
      <Field id="phone" label="Phone" error={errors.phone?.message}><Input id="phone" type="tel" inputMode="tel" {...d('phone')} {...register('phone')} /></Field>
      <Field id="deliveryDistrict" label="Delivery district" error={errors.deliveryDistrict?.message}>
        <Select id="deliveryDistrict" {...d('deliveryDistrict')} {...register('deliveryDistrict')}><option value="">Select district</option>{DISTRICTS.map((x) => <option key={x} value={x}>{x}</option>)}</Select>
      </Field>
      <Field id="deliveryAddress" label="Delivery address" error={errors.deliveryAddress?.message}><Input id="deliveryAddress" autoComplete="street-address" {...d('deliveryAddress')} {...register('deliveryAddress')} /></Field>
      <Field id="quantityKg" label="Quantity (kg)" error={errors.quantityKg?.message}><Input id="quantityKg" inputMode="numeric" {...d('quantityKg')} {...register('quantityKg')} /></Field>
      <div className="space-y-1 rounded-md bg-muted p-3 text-sm" aria-live="polite" data-testid="estimate">
        <div className="flex justify-between"><span>{est.ok ? `${watch('quantityKg')} kg × ${formatBdt(b.pricePerKg)}` : 'Subtotal'}</span><span>{est.ok ? formatBdt(est.subtotal) : '-'}</span></div>
        <div className="flex justify-between"><span>Delivery</span><span>{formatBdt(est.delivery)}</span></div>
        <div className="flex justify-between border-t border-border pt-1 text-base font-bold"><span>Estimated total</span><span>{est.ok ? formatBdt(est.total) : '-'}</span></div>
        <p className="pt-1 text-xs text-muted-foreground">Estimate only. The final amount is calculated by the server.</p>
      </div>
      <Button type="submit" size="lg" className="w-full" disabled aria-describedby="order-soon">Pre-order Now</Button>
      <p id="order-soon" className="text-center text-sm text-muted-foreground">Placing orders and online payment are not available yet in this build. Nothing is submitted.</p>
    </form>
  );
}

/**
 * Pre-order panel. PHASE 5 SCOPE: details, validated form fields, live DISPLAY-ONLY estimate and role-aware states.
 * Submitting an order (POST /api/orders) and the SSLCommerz redirect belong to the payment phase, so the buyer's button is disabled and says so.
 */
export function OrderPanel({ batch: b }: { batch: Batch }) {
  const { status, user } = useAuth();
  const blocked = !b.canOrder;
  let body: React.ReactNode;
  if (blocked) {
    body = (
      <div className="space-y-3">
        <Button size="lg" className="w-full" disabled>{b.orderBlockReason === 'SOLD_OUT' ? 'Sold Out' : 'Pre-order unavailable'}</Button>
        <p role="status" className="rounded-md bg-muted p-3 text-sm font-medium">{BLOCK_REASON_TEXT[b.orderBlockReason ?? 'NOT_OPEN'] ?? BLOCK_REASON_TEXT.NOT_OPEN}</p>
      </div>
    );
  } else if (status === 'loading') body = <Skeleton className="h-12 w-full" />;
  else if (status === 'anonymous' || status === 'error') {
    body = (
      <div className="space-y-3">
        <Button asChild size="lg" className="w-full"><Link href={loginUrlFor(`/batches/${b.id}`)}>Pre-order Now</Link></Button>
        <p className="text-center text-sm text-muted-foreground">You will be asked to log in first, then brought back here.</p>
      </div>
    );
  } else if (user && user.role !== 'user') {
    body = (
      <div className="space-y-3">
        <Button size="lg" className="w-full" disabled>Pre-order Now</Button>
        <p role="status" className="rounded-md bg-muted p-3 text-sm font-medium">Only buyers can place orders. You are signed in as {user.role === 'operator' ? 'a farmer' : 'an admin'}.</p>
      </div>
    );
  } else body = <BuyerForm b={b} />;

  return (
    <Card data-testid="order-panel"><CardContent className="space-y-4 p-5 pt-5"><h2 className="text-h3 font-semibold">Pre-order</h2><Summary b={b} />{body}</CardContent></Card>
  );
}

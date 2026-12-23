'use client';

import Link from 'next/link';
import { ArrowLeft, CalendarDays, MapPin, Sprout, Tractor } from 'lucide-react';
import { useEffect, useState } from 'react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchBatch } from '@/lib/api/batches';
import { ApiClientError, describeError } from '@/lib/api/errors';
import { formatBdt, formatDhakaDate, formatKg, soldPercent } from '@/lib/format';
import type { Batch } from '@/lib/schemas/batch';
import { BatchImage } from './BatchImage';
import { OrderPanel } from './OrderPanel';

type State = { kind: 'loading' } | { kind: 'notfound' } | { kind: 'error'; message: string } | { kind: 'ok'; batch: Batch };

export function BatchDetails({ id }: { id: string }) {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ kind: 'loading' });
    fetchBatch(id, ctrl.signal)
      .then((batch) => setState({ kind: 'ok', batch }))
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        setState(e instanceof ApiClientError && e.status === 404 ? { kind: 'notfound' } : { kind: 'error', message: describeError(e) });
      });
    return () => ctrl.abort();
  }, [id, attempt]);

  const back = <Button asChild variant="ghost" size="sm" className="mb-4"><Link href="/batches"><ArrowLeft aria-hidden />All batches</Link></Button>;

  if (state.kind === 'loading') return <div className="container-page py-10" role="status" aria-label="Loading batch"><Skeleton className="mb-6 h-8 w-40" /><div className="grid gap-8 lg:grid-cols-[2fr_1fr]"><Skeleton className="h-96" /><Skeleton className="h-96" /></div></div>;
  if (state.kind === 'notfound') return <div className="container-page py-10">{back}<EmptyState title="Batch not found" description="This batch does not exist or the link is incorrect." action={<Button asChild><Link href="/batches">Browse harvest batches</Link></Button>} /></div>;
  if (state.kind === 'error') return <div className="container-page py-10">{back}<ErrorState title="We could not load this batch" message={state.message} onRetry={() => setAttempt((a) => a + 1)} /></div>;

  const b = state.batch;
  const pct = soldPercent(b.soldKg, b.totalKg);
  return (
    <article className="container-page py-8">
      {back}
      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.4rem] border border-cream-200 bg-cream-100 shadow-card">
            <BatchImage src={b.image} alt={b.title} className="size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-900/55 via-transparent to-forest-900/10" />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2"><Badge tone="olive">{b.category}</Badge><StatusBadge kind="batch" value={b.status} />{b.isSoldOut ? <Badge tone="danger">Sold Out</Badge> : null}</div>
            <p className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full border border-white/40 bg-forest-900/80 px-3 py-1.5 text-xs font-semibold text-cream-50 backdrop-blur"><MapPin aria-hidden className="size-3.5 text-citrus-300" />{b.district} · Harvest {formatDhakaDate(b.harvestDate)}</p>
          </div>
          <header className="space-y-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[.17em] text-olive-700">The field ledger <span className="text-orange-700">/</span> {b.farmName}</p>
            <h1 className="text-display font-semibold leading-tight">{b.title}</h1>
            <p className="whitespace-pre-line text-lg text-muted-foreground">{b.description}</p>
          </header>
          <dl className="grid gap-4 rounded-2xl border border-cream-200 bg-cream-50 p-5 shadow-card sm:grid-cols-2">
            <div className="flex items-start gap-2"><Sprout aria-hidden className="mt-0.5 size-5 text-primary" /><div><dt className="text-sm text-muted-foreground">Crop</dt><dd className="font-semibold">{b.cropName}</dd></div></div>
            <div className="flex items-start gap-2"><MapPin aria-hidden className="mt-0.5 size-5 text-primary" /><div><dt className="text-sm text-muted-foreground">District</dt><dd className="font-semibold">{b.district}</dd></div></div>
            <div className="flex items-start gap-2"><CalendarDays aria-hidden className="mt-0.5 size-5 text-primary" /><div><dt className="text-sm text-muted-foreground">Harvest date</dt><dd className="font-semibold">{formatDhakaDate(b.harvestDate)}</dd></div></div>
            <div className="flex items-start gap-2"><Tractor aria-hidden className="mt-0.5 size-5 text-primary" /><div><dt className="text-sm text-muted-foreground">Farmer</dt><dd className="font-semibold">{b.operatorName}</dd><dd className="text-sm text-muted-foreground">{b.farmName}</dd></div></div>
          </dl>
          <section aria-labelledby="stock-h" className="space-y-3 rounded-2xl border border-olive-300/70 bg-olive-50 p-5 shadow-card">
            <h2 id="stock-h" className="text-h3 font-semibold">Availability</h2>
            <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Share of the batch already reserved" className="h-3 overflow-hidden rounded-full bg-cream-200"><div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} /></div>
            <p className="text-sm text-muted-foreground">{formatKg(b.availableKg)} available of {formatKg(b.totalKg)} · {formatKg(b.soldKg)} reserved · {formatBdt(b.pricePerKg)}/kg</p>
          </section>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start"><OrderPanel batch={b} /></aside>
      </div>
    </article>
  );
}

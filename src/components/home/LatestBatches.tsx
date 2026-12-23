'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BatchCard, BatchCardSkeleton } from '@/components/batches/BatchCard';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Reveal } from '@/components/common/Reveal';
import { Button } from '@/components/ui/button';
import { fetchLatestInStock } from '@/lib/api/batches';
import { describeError } from '@/lib/api/errors';
import type { Batch } from '@/lib/schemas/batch';

type State = { kind: 'loading' } | { kind: 'error'; message: string } | { kind: 'ok'; batches: Batch[] };

export function LatestBatches() {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    setState({ kind: 'loading' });
    fetchLatestInStock(6, ctrl.signal)
      .then((r) => setState({ kind: 'ok', batches: r.batches }))
      .catch((e: unknown) => { if (!ctrl.signal.aborted) setState({ kind: 'error', message: describeError(e) }); });
    return () => ctrl.abort();
  }, [attempt]);

  return (
    <section aria-labelledby="latest-h" className="container-page space-y-7 py-16 sm:py-20">
      <Reveal className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-olive-700">The upcoming harvest</p><h2 id="latest-h" className="text-h2 font-semibold">Fresh from the farms</h2><p className="mt-1 text-muted-foreground">The latest open batches that still have stock.</p></div>
        <Button asChild variant="outline"><Link href="/batches">View all batches</Link></Button>
      </Reveal>
      {state.kind === 'loading' ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <BatchCardSkeleton key={i} />)}</div> : null}
      {state.kind === 'error' ? <ErrorState title="We could not load the latest batches" message={state.message} onRetry={() => setAttempt((a) => a + 1)} /> : null}
      {state.kind === 'ok' && state.batches.length === 0 ? <EmptyState title="No batches open right now" description="Farmers add new harvests regularly. Please check back soon." /> : null}
      {state.kind === 'ok' && state.batches.length > 0 ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{state.batches.map((b) => <BatchCard key={b.id} batch={b} />)}</div> : null}
    </section>
  );
}

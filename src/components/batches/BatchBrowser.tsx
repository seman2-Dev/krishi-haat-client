'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { fetchBatches } from '@/lib/api/batches';
import { describeError } from '@/lib/api/errors';
import { parseBatchQuery, toSearchString, type BatchQuery } from '@/lib/api/batchQuery';
import type { BatchList } from '@/lib/schemas/batch';
import { BatchCard, BatchCardSkeleton } from './BatchCard';
import { BatchFilters } from './BatchFilters';
import { Pagination } from './Pagination';

type State = { kind: 'loading' } | { kind: 'error'; message: string } | { kind: 'ok'; data: BatchList };

/** /batches: the URL is the single source of truth (search, category, district, sort, page), so reload/back/share all work. */
export function BatchBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = useMemo(() => parseBatchQuery(params), [params]);
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  const update = useCallback((patch: Partial<BatchQuery>) => {
    router.push(`${pathname}${toSearchString({ ...query, ...patch })}`, { scroll: false });
  }, [router, pathname, query]);

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ kind: 'loading' });
    fetchBatches(query, ctrl.signal)
      .then((data) => {
        // Out-of-range page (e.g. a stale link): jump to the last real page instead of showing an empty grid.
        if (data.batches.length === 0 && data.total > 0 && query.page > data.totalPages) { router.replace(`${pathname}${toSearchString({ ...query, page: data.totalPages })}`, { scroll: false }); return; }
        setState({ kind: 'ok', data });
      })
      .catch((e: unknown) => { if (!ctrl.signal.aborted) setState({ kind: 'error', message: describeError(e) }); });
    return () => ctrl.abort();
  }, [query, attempt, router, pathname]);

  return (
    <div className="space-y-6">
      <BatchFilters query={query} onChange={update} />
      <div aria-live="polite" className="min-h-6 text-sm text-muted-foreground">
        {state.kind === 'ok' ? (state.data.total === 0 ? '' : `Showing ${state.data.batches.length} of ${state.data.total} batch${state.data.total === 1 ? '' : 'es'}`) : state.kind === 'loading' ? 'Loading batches...' : ''}
      </div>
      {state.kind === 'loading' ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="batch-skeletons">{Array.from({ length: 6 }, (_, i) => <BatchCardSkeleton key={i} />)}</div> : null}
      {state.kind === 'error' ? <ErrorState title="We could not load harvest batches" message={state.message} onRetry={() => setAttempt((a) => a + 1)} /> : null}
      {state.kind === 'ok' && state.data.batches.length === 0 ? (
        <EmptyState title="No harvest batches found" description="Try a different search, or clear the filters to see everything that is open for pre-order." />
      ) : null}
      {state.kind === 'ok' && state.data.batches.length > 0 ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{state.data.batches.map((b) => <BatchCard key={b.id} batch={b} />)}</div>
          <Pagination page={state.data.page} totalPages={state.data.totalPages} onPage={(p) => { update({ page: p }); window.scrollTo({ top: 0 }); }} />
        </>
      ) : null}
    </div>
  );
}

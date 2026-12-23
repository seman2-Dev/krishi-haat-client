'use client';

import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/input';
import { DEFAULT_QUERY, SORT_OPTIONS, type BatchQuery, type SortValue } from '@/lib/api/batchQuery';
import { CROP_CATEGORIES, DISTRICTS } from '@/lib/constants/geo';

/** Search is debounced (400 ms) so typing does not fire a request per keystroke; every control writes to the URL via `onChange`. */
export function BatchFilters({ query, onChange }: { query: BatchQuery; onChange: (patch: Partial<BatchQuery>) => void }) {
  const [text, setText] = useState(query.search);
  useEffect(() => { setText(query.search); }, [query.search]);
  useEffect(() => {
    if (text.trim() === query.search) return;
    const t = setTimeout(() => onChange({ search: text.trim().slice(0, 100), page: 1 }), 400);
    return () => clearTimeout(t);
  }, [text, query.search, onChange]);

  const active = query.search || query.category || query.district || query.sort !== 'latest';
  return (
    <form role="search" aria-label="Filter harvest batches" onSubmit={(e) => { e.preventDefault(); onChange({ search: text.trim().slice(0, 100), page: 1 }); }} className="grid gap-4 rounded-[1.35rem] border border-olive-300/70 bg-cream-100/75 p-4 shadow-card sm:p-5 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto] lg:items-end">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.15em] text-forest-800 md:col-span-2 lg:col-span-5"><span className="grid size-7 place-items-center rounded-full bg-forest-900 text-cream-50"><SlidersHorizontal aria-hidden className="size-3.5" /></span>Browse the harvest board</div>
      <div className="md:col-span-2 lg:col-span-1">
        <Label className="text-xs uppercase tracking-wider text-olive-800" htmlFor="batch-search">Search</Label>
        <div className="relative"><Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" /><Input id="batch-search" type="search" maxLength={100} placeholder="Mango, rice, crop name…" className="rounded-xl border-cream-300 bg-cream-50 pl-10" value={text} onChange={(e) => setText(e.target.value)} /></div>
      </div>
      <div><Label className="text-xs uppercase tracking-wider text-olive-800" htmlFor="batch-category">Category</Label>
        <Select className="rounded-xl border-cream-300 bg-cream-50" id="batch-category" value={query.category} onChange={(e) => onChange({ category: e.target.value, page: 1 })}><option value="">All categories</option>{CROP_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</Select></div>
      <div><Label className="text-xs uppercase tracking-wider text-olive-800" htmlFor="batch-district">District</Label>
        <Select className="rounded-xl border-cream-300 bg-cream-50" id="batch-district" value={query.district} onChange={(e) => onChange({ district: e.target.value, page: 1 })}><option value="">All districts</option>{DISTRICTS.map((c) => <option key={c} value={c}>{c}</option>)}</Select></div>
      <div><Label className="text-xs uppercase tracking-wider text-olive-800" htmlFor="batch-sort">Sort by</Label>
        <Select className="rounded-xl border-cream-300 bg-cream-50" id="batch-sort" value={query.sort} onChange={(e) => onChange({ sort: e.target.value as SortValue, page: 1 })}>{SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</Select></div>
      <Button type="button" variant="secondary" size="sm" className="rounded-xl" disabled={!active} onClick={() => { setText(''); onChange({ ...DEFAULT_QUERY }); }}><X aria-hidden />Clear</Button>
    </form>
  );
}

import { CROP_CATEGORIES, DISTRICTS } from '../constants/geo';

export const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'harvest-asc', label: 'Harvest date: soonest' },
] as const;
export type SortValue = (typeof SORT_OPTIONS)[number]['value'];

export const PAGE_SIZE = 9;

export interface BatchQuery { search: string; category: string; district: string; sort: SortValue; page: number }
export const DEFAULT_QUERY: BatchQuery = { search: '', category: '', district: '', sort: 'latest', page: 1 };

/**
 * URL -> safe query. The URL is the single source of truth (reload/share safe), so junk in it must never reach the server:
 * unknown categories/districts/sorts fall back to "all"/"latest", page is clamped to a positive integer, search is trimmed and capped at 100 chars.
 */
export function parseBatchQuery(params: { get(name: string): string | null }): BatchQuery {
  const search = (params.get('search') ?? '').trim().slice(0, 100);
  const cat = params.get('category') ?? '';
  const dist = params.get('district') ?? '';
  const sort = params.get('sort') ?? '';
  const pageRaw = Number(params.get('page') ?? '1');
  return {
    search,
    category: (CROP_CATEGORIES as readonly string[]).includes(cat) ? cat : '',
    district: (DISTRICTS as readonly string[]).includes(dist) ? dist : '',
    sort: SORT_OPTIONS.some((s) => s.value === sort) ? (sort as SortValue) : 'latest',
    page: Number.isInteger(pageRaw) && pageRaw >= 1 && pageRaw <= 100_000 ? pageRaw : 1,
  };
}

/** Query -> URL search string, omitting defaults so URLs stay short and canonical. */
export function toSearchString(q: BatchQuery): string {
  const p = new URLSearchParams();
  if (q.search) p.set('search', q.search);
  if (q.category) p.set('category', q.category);
  if (q.district) p.set('district', q.district);
  if (q.sort !== 'latest') p.set('sort', q.sort);
  if (q.page > 1) p.set('page', String(q.page));
  const s = p.toString();
  return s ? `?${s}` : '';
}

/** Query -> server request parameters (GET /api/batches). */
export const toApiQuery = (q: BatchQuery) => ({
  search: q.search || undefined, category: q.category || undefined, district: q.district || undefined,
  sort: q.sort, page: q.page, limit: PAGE_SIZE,
});

/** Page numbers to render: always first/last, a window around the current page, with `null` marking a gap. */
export function pageWindow(current: number, total: number, span = 1): Array<number | null> {
  if (total <= 1) return [];
  const pages = new Set<number>([1, total]);
  for (let i = current - span; i <= current + span; i++) if (i >= 1 && i <= total) pages.add(i);
  const sorted = [...pages].sort((a, b) => a - b);
  const out: Array<number | null> = [];
  sorted.forEach((p, i) => { if (i > 0 && p - (sorted[i - 1] as number) > 1) out.push(null); out.push(p); });
  return out;
}

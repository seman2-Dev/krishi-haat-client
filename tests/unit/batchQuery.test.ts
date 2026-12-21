import { describe, expect, it } from 'vitest';
import { DEFAULT_QUERY, pageWindow, parseBatchQuery, toApiQuery, toSearchString } from '@/lib/api/batchQuery';

const p = (s: string) => parseBatchQuery(new URLSearchParams(s));

describe('parseBatchQuery (URL -> safe query)', () => {
  it('defaults when empty', () => expect(p('')).toEqual(DEFAULT_QUERY));
  it('reads valid params', () => expect(p('search=mango&category=Fruit&district=Rajshahi&sort=price-asc&page=3')).toEqual({ search: 'mango', category: 'Fruit', district: 'Rajshahi', sort: 'price-asc', page: 3 }));
  it('drops junk: unknown category/district/sort, bad pages, overlong search', () => {
    expect(p('category=Weapons&district=Atlantis&sort=drop-table&page=-2').page).toBe(1);
    const q = p(`category=Weapons&district=Atlantis&sort=drop-table&page=abc&search=${'x'.repeat(300)}`);
    expect([q.category, q.district, q.sort, q.page, q.search.length]).toEqual(['', '', 'latest', 1, 100]);
    expect(p('page=2.5').page).toBe(1);
    expect(p('page=0').page).toBe(1);
  });
  it('trims the search text', () => expect(p('search=%20%20rice%20%20').search).toBe('rice'));
});

describe('toSearchString / toApiQuery', () => {
  it('omits defaults for canonical URLs', () => expect(toSearchString(DEFAULT_QUERY)).toBe(''));
  it('round-trips', () => {
    const q = { search: 'a b', category: 'Fish', district: 'Dhaka', sort: 'harvest-asc' as const, page: 2 };
    expect(parseBatchQuery(new URLSearchParams(toSearchString(q).slice(1)))).toEqual(q);
  });
  it('sends only server-known parameters with limit 9', () => {
    expect(toApiQuery({ ...DEFAULT_QUERY, search: 'x', page: 2 })).toEqual({ search: 'x', category: undefined, district: undefined, sort: 'latest', page: 2, limit: 9 });
  });
});

describe('pageWindow', () => {
  it('is empty for a single page', () => expect(pageWindow(1, 1)).toEqual([]));
  it('shows everything for few pages', () => expect(pageWindow(2, 3)).toEqual([1, 2, 3]));
  it('shows gaps for many pages', () => {
    expect(pageWindow(1, 10)).toEqual([1, 2, null, 10]);
    expect(pageWindow(5, 10)).toEqual([1, null, 4, 5, 6, null, 10]);
    expect(pageWindow(10, 10)).toEqual([1, null, 9, 10]);
  });
});

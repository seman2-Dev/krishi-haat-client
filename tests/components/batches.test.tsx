import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sample } from '../unit/batchSchema.test';
import type { Batch } from '@/lib/schemas/batch';

// ---- MOCKED: data layer and router. These tests prove UI behaviour only, NOT real server integration. ----
const fetchBatches = vi.fn(); const fetchBatch = vi.fn(); const fetchLatest = vi.fn();
vi.mock('@/lib/api/batches', () => ({ fetchBatches: (...a: unknown[]) => fetchBatches(...a), fetchBatch: (...a: unknown[]) => fetchBatch(...a), fetchLatestInStock: (...a: unknown[]) => fetchLatest(...a) }));
const push = vi.fn(); const replace = vi.fn(); const router = { push, replace }; // stable identity like Next's router
let search = '';
// Next returns a STABLE object between renders for the same URL; the mock must too or effects keyed on it loop forever.
const cache = new Map<string, URLSearchParams>();
const stableParams = (s: string) => { if (!cache.has(s)) cache.set(s, new URLSearchParams(s)); return cache.get(s)!; };
vi.mock('next/navigation', () => ({ useRouter: () => router, usePathname: () => '/batches', useSearchParams: () => stableParams(search) }));

import { BatchBrowser } from '@/components/batches/BatchBrowser';
import { BatchCard } from '@/components/batches/BatchCard';
import { BatchDetails } from '@/components/batches/BatchDetails';
import { LatestBatches } from '@/components/home/LatestBatches';
import { ApiClientError } from '@/lib/api/errors';
import { makeUser, renderWithAuth } from './helpers';

const mk = (over: Partial<Batch> = {}): Batch => ({ ...sample, ...over } as Batch);
const list = (batches: Batch[], over: Record<string, unknown> = {}) => ({ success: true, batches, total: batches.length, page: 1, limit: 9, totalPages: batches.length ? 1 : 0, ...over });
beforeEach(() => { [fetchBatches, fetchBatch, fetchLatest, push, replace].forEach((m) => m.mockReset()); search = ''; });

describe('BatchCard', () => {
  it('shows crop data, Dhaka harvest date and links to details', () => {
    render(<BatchCard batch={mk()} />);
    expect(screen.getByText('Rajshahi Himsagar harvest')).toBeInTheDocument();
    expect(screen.getByText('Harvest 10 Jan 2027')).toBeInTheDocument();
    expect(screen.getByText('80 kg available')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view details/i })).toHaveAttribute('href', '/batches/b1');
  });
  it('shows a Sold Out badge', () => {
    render(<BatchCard batch={mk({ isSoldOut: true, availableKg: 0, canOrder: false })} />);
    expect(screen.getByText('Sold Out')).toBeInTheDocument();
    expect(screen.getByText('No stock left')).toBeInTheDocument();
  });
});

describe('BatchBrowser', () => {
  it('shows skeletons then the grid; requests the URL-derived query with limit 9', async () => {
    search = 'search=mango&category=Fruit&sort=price-asc&page=2';
    fetchBatches.mockResolvedValue(list([mk(), mk({ id: 'b2', title: 'Second' })], { page: 2, totalPages: 3, total: 20 }));
    render(<BatchBrowser />);
    expect(screen.getByTestId('batch-skeletons')).toBeInTheDocument();
    expect(await screen.findByText('Second')).toBeInTheDocument();
    expect(fetchBatches.mock.calls[0]![0]).toEqual({ search: 'mango', category: 'Fruit', district: '', sort: 'price-asc', page: 2 });
    expect(screen.getByText('Showing 2 of 20 batches')).toBeInTheDocument();
  });
  it('empty result -> empty state (not a blank grid)', async () => {
    fetchBatches.mockResolvedValue(list([]));
    render(<BatchBrowser />);
    expect(await screen.findByText('No harvest batches found')).toBeInTheDocument();
  });
  it('server/network failure -> error state with working Retry', async () => {
    fetchBatches.mockRejectedValueOnce(new ApiClientError(0, 'NETWORK_ERROR', 'x')).mockResolvedValueOnce(list([mk()]));
    render(<BatchBrowser />);
    expect(await screen.findByText(/could not reach the server/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByText('Rajshahi Himsagar harvest')).toBeInTheDocument();
  });
  it('changing category/district/sort writes the URL and resets the page to 1', async () => {
    search = 'page=3';
    fetchBatches.mockResolvedValue(list([mk()], { page: 3, totalPages: 3, total: 25 }));
    render(<BatchBrowser />);
    await screen.findByText('Rajshahi Himsagar harvest');
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'Fish');
    expect(push).toHaveBeenLastCalledWith('/batches?category=Fish', { scroll: false });
    await userEvent.selectOptions(screen.getByLabelText('District'), 'Dhaka');
    expect(push).toHaveBeenLastCalledWith('/batches?district=Dhaka', { scroll: false });
    await userEvent.selectOptions(screen.getByLabelText('Sort by'), 'price-desc');
    expect(push).toHaveBeenLastCalledWith('/batches?sort=price-desc', { scroll: false });
  });
  it('search is debounced and trimmed', async () => {
    fetchBatches.mockResolvedValue(list([mk()]));
    render(<BatchBrowser />);
    await screen.findByText('Rajshahi Himsagar harvest');
    await userEvent.type(screen.getByLabelText('Search'), ' mango ');
    expect(push).not.toHaveBeenCalled();
    await waitFor(() => expect(push).toHaveBeenCalledTimes(1), { timeout: 2000 });
    expect(push).toHaveBeenLastCalledWith('/batches?search=mango', { scroll: false });
  });
  it('pagination: Previous disabled on page 1, Next goes to page 2', async () => {
    fetchBatches.mockResolvedValue(list([mk()], { total: 20, totalPages: 3 }));
    window.scrollTo = vi.fn() as never;
    render(<BatchBrowser />);
    await screen.findByText('Rajshahi Himsagar harvest');
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(push).toHaveBeenLastCalledWith('/batches?page=2', { scroll: false });
  });
  it('a stale out-of-range page redirects to the last real page', async () => {
    search = 'page=9';
    fetchBatches.mockResolvedValue(list([], { total: 12, page: 9, totalPages: 2 }));
    render(<BatchBrowser />);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/batches?page=2', { scroll: false }));
  });
  it('Clear resets everything', async () => {
    search = 'category=Fish&district=Dhaka';
    fetchBatches.mockResolvedValue(list([mk()]));
    render(<BatchBrowser />);
    await screen.findByText('Rajshahi Himsagar harvest');
    await userEvent.click(screen.getByRole('button', { name: /clear/i }));
    expect(push).toHaveBeenLastCalledWith('/batches', { scroll: false });
  });
});

describe('BatchDetails + OrderPanel', () => {
  const show = async (b: Batch, ctx: Parameters<typeof renderWithAuth>[1]) => { fetchBatch.mockResolvedValue(b); renderWithAuth(<BatchDetails id={b.id} />, ctx); await screen.findByRole('heading', { level: 1, name: b.title }); };
  it('renders all fields and the progress bar', async () => {
    await show(mk(), { status: 'anonymous' });
    expect(screen.getByText('Karim')).toBeInTheDocument();
    expect(screen.getByText('Green Farm')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '20');
    expect(screen.getByText(/80 kg available of 100 kg/)).toBeInTheDocument();
    expect(screen.queryByLabelText('Quantity (kg)')).toBeNull(); // no order form for logged-out visitors
  });
  it('anonymous: "Pre-order Now" goes to login with a safe next that returns to this batch (B-06)', async () => {
    await show(mk(), { status: 'anonymous' });
    expect(screen.getByRole('link', { name: 'Pre-order Now' })).toHaveAttribute('href', '/login?next=%2Fbatches%2Fb1');
  });
  it('buyer: form fields, read-only name/email, prefilled profile data, live estimate, button disabled with an honest note', async () => {
    await show(mk(), { status: 'authenticated', user: makeUser({ phone: '01712345678', district: 'Dhaka' }) });
    expect(screen.getByLabelText('Name')).toHaveAttribute('readonly');
    expect(screen.getByLabelText('Email')).toHaveValue('rahim@example.com');
    expect(screen.getByLabelText('Phone')).toHaveValue('01712345678');
    expect(screen.getByLabelText('Delivery district')).toHaveValue('Dhaka');
    expect(within(screen.getByTestId('estimate')).getByText('৳660')).toBeInTheDocument(); // 5 kg x 120 + 60 delivery
    const q = screen.getByLabelText('Quantity (kg)');
    await userEvent.clear(q); await userEvent.type(q, '10');
    expect(within(screen.getByTestId('estimate')).getByText('৳1,260')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pre-order Now' })).toBeDisabled();
    expect(screen.getByText(/not available yet in this build/i)).toBeInTheDocument();
  });
  it('buyer: phone and address are validated with messages', async () => {
    await show(mk(), { status: 'authenticated', user: makeUser() });
    await userEvent.type(screen.getByLabelText('Phone'), '123');
    expect(await screen.findByText(/valid Bangladesh mobile number/i)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Delivery address'), 'ab');
    expect(await screen.findByText(/at least 5 characters/i)).toBeInTheDocument();
  });
  it.each([['operator', /signed in as a farmer/i], ['admin', /signed in as an admin/i]] as const)('%s: "Only buyers can place orders." and a disabled button (B-07)', async (role, msg) => {
    await show(mk(), { status: 'authenticated', user: makeUser({ role }) });
    expect(screen.getByText(/Only buyers can place orders\./)).toBeInTheDocument();
    expect(screen.getByText(msg)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pre-order Now' })).toBeDisabled();
    expect(screen.queryByLabelText('Quantity (kg)')).toBeNull();
  });
  it('invalid quantity shows the reason and a dash instead of a total', async () => {
    await show(mk(), { status: 'authenticated', user: makeUser() });
    const q = screen.getByLabelText('Quantity (kg)');
    await userEvent.clear(q); await userEvent.type(q, '2');
    expect(await screen.findByText('The minimum order is 5 kg.')).toBeInTheDocument();
    await userEvent.clear(q); await userEvent.type(q, '999');
    expect(await screen.findByText('Only 80 kg is available.')).toBeInTheDocument();
    expect(within(screen.getByTestId('estimate')).getAllByText('-').length).toBe(2);
  });
  it.each([['SOLD_OUT', /sold out/i], ['NOT_OPEN', /no longer open/i], ['HARVEST_DATE_PASSED', /harvest date has passed/i]] as const)('server says canOrder=false (%s) -> message, no quantity form', async (reason, msg) => {
    await show(mk({ canOrder: false, orderBlockReason: reason, isSoldOut: reason === 'SOLD_OUT' }), { status: 'authenticated', user: makeUser() });
    expect(screen.getByText(msg, { selector: 'p' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Quantity (kg)')).toBeNull();
    expect(screen.getByRole('button', { name: reason === 'SOLD_OUT' ? 'Sold Out' : 'Pre-order unavailable' })).toBeDisabled(); // B-02 / B-08
  });
  it('404 -> Batch not found page', async () => {
    fetchBatch.mockRejectedValue(new ApiClientError(404, 'NOT_FOUND', 'nope'));
    renderWithAuth(<BatchDetails id="zzz" />, { status: 'anonymous' });
    expect(await screen.findByText('Batch not found')).toBeInTheDocument();
  });
  it('500 -> error state with Retry', async () => {
    fetchBatch.mockRejectedValueOnce(new ApiClientError(500, 'SERVER_ERROR', 'x')).mockResolvedValueOnce(mk());
    renderWithAuth(<BatchDetails id="b1" />, { status: 'anonymous' });
    await userEvent.click(await screen.findByRole('button', { name: /try again/i }));
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
  });
});

describe('LatestBatches (home)', () => {
  it('renders cards, empty state and error', async () => {
    fetchLatest.mockResolvedValueOnce(list([mk()]));
    const a = render(<LatestBatches />);
    expect(await screen.findByText('Rajshahi Himsagar harvest')).toBeInTheDocument();
    a.unmount();
    fetchLatest.mockResolvedValueOnce(list([]));
    const b = render(<LatestBatches />);
    expect(await screen.findByText('No batches open right now')).toBeInTheDocument();
    b.unmount();
    fetchLatest.mockRejectedValueOnce(new ApiClientError(500, 'SERVER_ERROR', 'x'));
    render(<LatestBatches />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load the latest/i);
  });
});
void act;

import { apiFetch } from './client';
import { toApiQuery, type BatchQuery } from './batchQuery';
import { batchDetailResponseSchema, batchListResponseSchema } from '../schemas/batch';

/** GET /api/batches (public: no token is sent). */
export const fetchBatches = (q: BatchQuery, signal?: AbortSignal) =>
  apiFetch('/api/batches', { auth: false, query: toApiQuery(q), schema: batchListResponseSchema, signal });

/** Home page: the latest open batches that still have stock. */
export const fetchLatestInStock = (limit = 6, signal?: AbortSignal) =>
  apiFetch('/api/batches', { auth: false, query: { sort: 'latest', inStock: true, limit, page: 1 }, schema: batchListResponseSchema, signal });

/** GET /api/batches/:id (public; any status). The id is URL-encoded; the server answers 404 for unknown or malformed ids. */
export const fetchBatch = (id: string, signal?: AbortSignal) =>
  apiFetch(`/api/batches/${encodeURIComponent(id)}`, { auth: false, schema: batchDetailResponseSchema, signal }).then((r) => r.batch);

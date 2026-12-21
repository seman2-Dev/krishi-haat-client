import { z } from 'zod';

export const ORDER_BLOCK_REASONS = ['SOLD_OUT', 'NOT_OPEN', 'HARVEST_DATE_PASSED'] as const;
export type OrderBlockReason = (typeof ORDER_BLOCK_REASONS)[number];

/**
 * Public batch projection, checked against the REAL server code (src/modules/batch/batch.view.ts), not only the contract:
 * `harvestDate`, `orderClosesAt` and `createdAt` are ISO instants (harvest day = midnight Asia/Dhaka), NOT "YYYY-MM-DD".
 * `operatorEmail` is never part of the public view.
 */
export const batchSchema = z.object({
  id: z.string(),
  cropId: z.string(),
  cropName: z.string(),
  category: z.string(),
  title: z.string(),
  description: z.string(),
  image: z.string(),
  district: z.string(),
  harvestDate: z.string(),
  orderClosesAt: z.string().optional(),
  totalKg: z.number(),
  availableKg: z.number(),
  soldKg: z.number(),
  pricePerKg: z.number(),
  minOrderKg: z.number(),
  deliveryCharge: z.number(),
  status: z.enum(['open', 'dispatched', 'delivered', 'cancelled']),
  isSoldOut: z.boolean(),
  canOrder: z.boolean(),
  orderBlockReason: z.enum(ORDER_BLOCK_REASONS).optional(),
  operatorName: z.string(),
  farmName: z.string(),
  createdAt: z.string().optional(),
});
export type Batch = z.infer<typeof batchSchema>;

// Arrays are bounded (server max page size is 50): unbounded z.array() is the trigger of the zod advisory CVE-2023-54404 (see docs/SECURITY-AUDIT.md).
export const batchListResponseSchema = z.object({
  success: z.literal(true),
  batches: z.array(batchSchema).max(50),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  totalPages: z.number().int().nonnegative(),
});
export type BatchList = z.infer<typeof batchListResponseSchema>;

export const batchDetailResponseSchema = z.object({ success: z.literal(true), batch: batchSchema });

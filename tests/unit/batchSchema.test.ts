import { describe, expect, it } from 'vitest';
import { batchDetailResponseSchema, batchListResponseSchema } from '@/lib/schemas/batch';

export const sample = {
  id: 'b1', cropId: 'c1', cropName: 'Himsagar Mango', category: 'Fruit', title: 'Rajshahi Himsagar harvest', description: 'Sweet mangoes from our orchard.', image: 'https://img.example/m.jpg',
  district: 'Rajshahi', harvestDate: '2027-01-09T18:00:00.000Z', orderClosesAt: '2027-01-10T18:00:00.000Z', totalKg: 100, availableKg: 80, soldKg: 20, pricePerKg: 120, minOrderKg: 5, deliveryCharge: 60,
  status: 'open', isSoldOut: false, canOrder: true, operatorName: 'Karim', farmName: 'Green Farm', createdAt: '2026-12-01T00:00:00.000Z',
};

describe('batch response schemas', () => {
  it('accepts the real server shape (ISO instants for dates)', () => {
    expect(batchDetailResponseSchema.safeParse({ success: true, batch: sample }).success).toBe(true);
    expect(batchListResponseSchema.safeParse({ success: true, batches: [sample], total: 1, page: 1, limit: 9, totalPages: 1 }).success).toBe(true);
  });
  it('accepts an empty result (totalPages 0)', () => expect(batchListResponseSchema.safeParse({ success: true, batches: [], total: 0, page: 1, limit: 9, totalPages: 0 }).success).toBe(true));
  it('accepts orderBlockReason values and rejects unknown ones', () => {
    expect(batchDetailResponseSchema.safeParse({ success: true, batch: { ...sample, canOrder: false, orderBlockReason: 'SOLD_OUT' } }).success).toBe(true);
    expect(batchDetailResponseSchema.safeParse({ success: true, batch: { ...sample, orderBlockReason: 'WHATEVER' } }).success).toBe(false);
  });
  it('rejects missing/mistyped fields', () => {
    expect(batchDetailResponseSchema.safeParse({ success: true, batch: { ...sample, pricePerKg: '120' } }).success).toBe(false);
    expect(batchDetailResponseSchema.safeParse({ success: false, batch: sample }).success).toBe(false);
  });
  it('bounds the list array at 50 (zod CVE-2023-54404 mitigation)', () => {
    const many = Array.from({ length: 51 }, () => sample);
    expect(batchListResponseSchema.safeParse({ success: true, batches: many, total: 51, page: 1, limit: 50, totalPages: 2 }).success).toBe(false);
  });
});

import type { Batch } from '../schemas/batch';

/** Server limits for one order total (krishihaat-server order.service.ts): 10.00 - 500000.00 BDT. */
export const MIN_ORDER_TOTAL = 10;
export const MAX_ORDER_TOTAL = 500_000;

export interface Estimate { ok: boolean; error?: string; subtotal: number; delivery: number; total: number }

const paisa = (n: number) => Math.round(n * 100);

/**
 * DISPLAY-ONLY estimate (integer paisa arithmetic to avoid float drift). It mirrors the server's checks so buyers get instant feedback,
 * but the server re-validates and computes the only authoritative amount. Nothing computed here is ever sent as a price or total.
 */
export function estimateOrder(b: Pick<Batch, 'pricePerKg' | 'deliveryCharge' | 'minOrderKg' | 'availableKg'>, rawQty: string): Estimate {
  const empty = { subtotal: 0, delivery: b.deliveryCharge, total: 0 };
  const text = rawQty.trim();
  if (text === '') return { ok: false, error: 'Enter the quantity you want to order.', ...empty };
  if (!/^\d+(\.\d+)?$/.test(text)) return { ok: false, error: 'Quantity must be a number.', ...empty };
  const qty = Number(text);
  if (!Number.isInteger(qty)) return { ok: false, error: 'Quantity must be a whole number of kg.', ...empty };
  if (qty <= 0) return { ok: false, error: 'Quantity must be greater than 0.', ...empty };
  if (qty < b.minOrderKg) return { ok: false, error: `The minimum order is ${b.minOrderKg} kg.`, ...empty };
  if (qty > b.availableKg) return { ok: false, error: `Only ${b.availableKg} kg is available.`, ...empty };
  const subtotal = paisa(qty * b.pricePerKg) / 100;
  const total = (paisa(qty * b.pricePerKg) + paisa(b.deliveryCharge)) / 100;
  if (total < MIN_ORDER_TOTAL || total > MAX_ORDER_TOTAL) return { ok: false, error: `Order total must be between ৳${MIN_ORDER_TOTAL} and ৳${MAX_ORDER_TOTAL.toLocaleString('en-US')}.`, subtotal, delivery: b.deliveryCharge, total };
  return { ok: true, subtotal, delivery: b.deliveryCharge, total };
}

export const BLOCK_REASON_TEXT: Record<string, string> = {
  SOLD_OUT: 'This batch is sold out.',
  NOT_OPEN: 'This batch is no longer open for pre-orders.',
  HARVEST_DATE_PASSED: 'Pre-ordering for this batch has closed because the harvest date has passed.',
};

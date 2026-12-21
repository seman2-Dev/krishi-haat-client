import { describe, expect, it } from 'vitest';
import { estimateOrder } from '@/lib/order/estimate';

const b = { pricePerKg: 120, deliveryCharge: 60, minOrderKg: 5, availableKg: 40 };

describe('estimateOrder (display-only mirror of server rules)', () => {
  it('computes subtotal, delivery and total', () => expect(estimateOrder(b, '10')).toEqual({ ok: true, subtotal: 1200, delivery: 60, total: 1260 }));
  it('avoids float drift (integer paisa)', () => expect(estimateOrder({ ...b, minOrderKg: 1, pricePerKg: 33.33, deliveryCharge: 0.1 }, '3').total).toBe(100.09));
  it.each([['', /enter the quantity/i], ['abc', /must be a number/i], ['2.5', /whole number/i], ['0', /greater than 0/i], ['-3', /must be a number/i], ['4', /minimum order is 5 kg/i], ['41', /only 40 kg is available/i]])('rejects %j', (q, msg) => {
    const e = estimateOrder(b, q);
    expect(e.ok).toBe(false);
    expect(e.error).toMatch(msg);
  });
  it('accepts the exact minimum and maximum', () => { expect(estimateOrder(b, '5').ok).toBe(true); expect(estimateOrder(b, '40').ok).toBe(true); });
  it('enforces the server total limits (10.00 - 500000.00)', () => {
    expect(estimateOrder({ pricePerKg: 1, deliveryCharge: 1, minOrderKg: 1, availableKg: 10 }, '1').error).toMatch(/between ৳10 and ৳500,000/);
    expect(estimateOrder({ pricePerKg: 100000, deliveryCharge: 60, minOrderKg: 1, availableKg: 100 }, '6').ok).toBe(false);
  });
});

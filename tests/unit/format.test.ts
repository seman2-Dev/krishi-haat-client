import { describe, expect, it } from 'vitest';
import { formatBdt, formatDhakaDate, formatKg, soldPercent } from '@/lib/format';

describe('format helpers', () => {
  it('renders the harvest day in Asia/Dhaka, not UTC (server stores midnight Dhaka = 18:00Z the day before)', () => {
    expect(formatDhakaDate('2027-01-09T18:00:00.000Z')).toBe('10 Jan 2027');
    expect(formatDhakaDate('2026-12-31T18:00:00.000Z')).toBe('1 Jan 2027');
  });
  it('is safe on garbage', () => expect(formatDhakaDate('nope')).toBe('-'));
  it('money and kg', () => { expect(formatBdt(120)).toBe('৳120'); expect(formatBdt(1234.5)).toBe('৳1,234.50'); expect(formatKg(12.5)).toBe('12.5 kg'); });
  it('soldPercent clamps and guards zero', () => { expect(soldPercent(25, 100)).toBe(25); expect(soldPercent(500, 100)).toBe(100); expect(soldPercent(1, 0)).toBe(0); });
});

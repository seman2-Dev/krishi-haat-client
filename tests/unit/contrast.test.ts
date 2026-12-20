// @ts-expect-error plain .mjs script without types
import { PAIRS, ratio } from '../../scripts/check-contrast.mjs';
import { describe, expect, it } from 'vitest';

describe('WCAG contrast helper', () => {
  it('computes known reference ratios', () => {
    expect(ratio('#000000', '#ffffff')).toBeCloseTo(21, 0);
    expect(ratio('#777777', '#ffffff')).toBeLessThan(4.5); // classic AA failure
    expect(ratio('#767676', '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });
  it('defines a meaningful number of token pairs', () => expect((PAIRS as unknown[]).length).toBeGreaterThanOrEqual(25));
});

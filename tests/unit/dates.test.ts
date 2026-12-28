import { describe, expect, it } from 'vitest';
import { decimalYear, formatDate } from '../../src/lib/dates';

describe('dates', () => {
  it('converts dates to decimal years', () => {
    expect(decimalYear(new Date(2026, 0, 1))).toBe(2026);
    expect(decimalYear(new Date(2026, 6, 2, 12))).toBeCloseTo(2026.5, 2);
  });
  it('formats dates without the time', () => expect(formatDate(new Date('2026-12-28T10:00:00Z'))).toBe('2026-12-28'));
});

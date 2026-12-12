import { describe, expect, it } from 'vitest';
import {
  formatMoney,
  formatNumber,
  formatPercent,
  formatSignedMoney,
} from '../translations';

describe('BiDi-safe number and currency formatting', () => {
  it('uses non-breaking space as thousands separator so RTL never splits grouped digits', () => {
    const formatted = formatNumber(12345.67, 2);
    expect(formatted).toBe('12\u00A0345,67');
    expect(formatted).not.toContain(' ');
  });

  it('isolates currency numbers in LTR isolate markers in both FR and AR', () => {
    const fr = formatMoney(10000, 'fr');
    expect(fr).toBe('\u206610\u00A0000,00\u2069 DH');

    const ar = formatMoney(10000, 'ar');
    expect(ar).toBe('\u206610\u00A0000,00\u2069 د.م.');
  });

  it('keeps signs attached inside LTR isolate in formatSignedMoney', () => {
    const neg = formatSignedMoney(268.8, 'ar', '-');
    expect(neg).toBe('\u2066-268,80\u2069 د.م.');

    const pos = formatSignedMoney(-500, 'ar', '+');
    expect(pos).toBe('\u2066+500,00\u2069 د.م.');
  });

  it('isolates percentages in LTR isolate markers', () => {
    expect(formatPercent(0.45, 0)).toBe('\u206645%\u2069');
    expect(formatPercent(0.0448, 2)).toBe('\u20664,48%\u2069');
  });
});

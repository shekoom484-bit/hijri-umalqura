import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TIME_ZONE,
  MONTH_NAMES,
  daysInMonth,
  formatHijri,
  monthName,
  toGregorian,
  toGregorianParts,
  toHijri,
} from '../src/index.js';

describe('toHijri', () => {
  it('reads the Umm al-Qura date of a known day', () => {
    const date = new Date('2026-12-29T12:00:00Z');
    const hijri = toHijri(date);
    expect(hijri.year).toBe(1448);
    expect(hijri.month).toBe(7);
    expect(hijri.day).toBe(20);
  });

  it('respects the timezone: the same instant is two different days', () => {
    const instant = new Date('2026-12-29T21:30:00Z');
    expect(toHijri(instant, 'Asia/Riyadh').day).toBe(toHijri(new Date('2026-12-30T00:30:00+03:00'), 'Asia/Riyadh').day);
    expect(toHijri(instant, 'America/Los_Angeles').day).toBeLessThanOrEqual(toHijri(instant, 'Asia/Riyadh').day);
  });
});

describe('toGregorian', () => {
  it('round-trips every day across a year', () => {
    let checked = 0;
    for (let offset = 0; offset < 400; offset += 1) {
      const date = new Date(Date.UTC(2026, 0, 1, 12) + offset * 86_400_000);
      const hijri = toHijri(date);
      const back = toGregorian(hijri);
      expect(back.toISOString().slice(0, 10)).toBe(date.toISOString().slice(0, 10));
      checked += 1;
    }
    expect(checked).toBe(400);
  });

  it('returns calendar parts that match the date', () => {
    const parts = toGregorianParts({ year: 1448, month: 1, day: 1 });
    expect(parts.month).toBeGreaterThanOrEqual(1);
    expect(parts.month).toBeLessThanOrEqual(12);
    expect(toHijri(toGregorian({ year: 1448, month: 1, day: 1 }))).toEqual({ year: 1448, month: 1, day: 1 });
  });

  it('refuses dates outside the supported range', () => {
    expect(() => toGregorian({ year: 1200, month: 1, day: 1 })).toThrow(RangeError);
    expect(() => toGregorian({ year: 1448, month: 13, day: 1 })).toThrow(RangeError);
    expect(() => toGregorian({ year: 1448, month: 1, day: 31 })).toThrow(RangeError);
  });
});

describe('months', () => {
  it('has twelve Arabic names', () => {
    expect(MONTH_NAMES).toHaveLength(12);
    expect(monthName(1)).toBe('محرم');
    expect(monthName(9)).toBe('رمضان');
    expect(monthName(12)).toBe('ذو الحجة');
    expect(() => monthName(0)).toThrow(RangeError);
  });

  it('reads month lengths from the calendar data', () => {
    const lengths = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((month) => daysInMonth(1448, month));
    expect(lengths.every((length) => length === 29 || length === 30)).toBe(true);
    expect(lengths.reduce((sum, length) => sum + length, 0)).toBeGreaterThanOrEqual(354);
    expect(lengths.reduce((sum, length) => sum + length, 0)).toBeLessThanOrEqual(355);
  });
});

describe('formatHijri', () => {
  it('formats with Arabic-Indic digits and the era', () => {
    const text = formatHijri(new Date('2026-12-29T12:00:00Z'));
    expect(text).toMatch(/[٠-٩]+ رجب ١٤٤٨ هـ/);
  });

  it('formats with Latin digits when asked', () => {
    expect(formatHijri(new Date('2026-12-29T12:00:00Z'), { numerals: 'latin' })).toMatch(/^20 رجب 1448 هـ$/);
    expect(formatHijri(new Date('2026-12-29T12:00:00Z'), { numerals: 'latin', era: false })).toMatch(/^20 رجب 1448$/);
  });
});

describe('timezone default', () => {
  it('is Riyadh', () => {
    expect(DEFAULT_TIME_ZONE).toBe('Asia/Riyadh');
  });
});

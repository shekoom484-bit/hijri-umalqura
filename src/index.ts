export type HijriDate = { year: number; month: number; day: number };
export type GregorianDate = { year: number; month: number; day: number };

/** Umm al-Qura month names, in order. */
export const MONTH_NAMES = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
] as const;

export const DEFAULT_TIME_ZONE = 'Asia/Riyadh';

const CALENDAR = 'islamic-umalqura';
const DAY_MS = 86_400_000;

function partsFormatter(timeZone: string): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(`en-u-ca-${CALENDAR}-nu-latn`, {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
}

/** Hijri date of an instant, in the given timezone (Asia/Riyadh by default). */
export function toHijri(date: Date, timeZone: string = DEFAULT_TIME_ZONE): HijriDate {
  const parts = partsFormatter(timeZone).formatToParts(date);
  const get = (type: string) => Number((parts.find((part) => part.type === type)?.value ?? '').replace(/\D/g, ''));
  return { year: get('year'), month: get('month'), day: get('day') };
}

function serial(value: HijriDate): number {
  return value.year * 10_000 + value.month * 100 + value.day;
}

/** Rough Gregorian instant for a Hijri date, used as the search starting point. */
function estimate(hijri: HijriDate): number {
  const days = Math.floor((hijri.year - 1) * 354.36707) + Math.floor((hijri.month - 1) * 29.530588) + (hijri.day - 1);
  return Date.UTC(622, 6, 19) + days * DAY_MS;
}

/**
 * Gregorian day for a Hijri date, returned as midday UTC of that day.
 * The search is needed because Umm al-Qura month lengths come from the calendar
 * data itself, not from a formula.
 */
export function toGregorian(hijri: HijriDate, timeZone: string = DEFAULT_TIME_ZONE): Date {
  assertHijri(hijri);
  const target = serial(hijri);
  let candidate = new Date(estimate(hijri));
  candidate.setUTCHours(12, 0, 0, 0);

  for (let step = 0; step < 12; step += 1) {
    const current = toHijri(candidate, timeZone);
    const difference = serial(current) - target;
    if (difference === 0) return candidate;
    candidate = new Date(candidate.getTime() - Math.sign(difference) * DAY_MS);
  }

  throw new RangeError(`could not resolve ${hijri.year}-${hijri.month}-${hijri.day} in Umm al-Qura`);
}

/** Gregorian calendar parts of a Hijri date. */
export function toGregorianParts(hijri: HijriDate, timeZone: string = DEFAULT_TIME_ZONE): GregorianDate {
  const date = toGregorian(hijri, timeZone);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

export function monthName(month: number): string {
  const name = MONTH_NAMES[month - 1];
  if (!name) throw new RangeError(`month out of range: ${month}`);
  return name;
}

/** 29 or 30, read from the calendar data rather than assumed. */
export function daysInMonth(year: number, month: number): 29 | 30 {
  monthName(month);
  try {
    toGregorian({ year, month, day: 30 });
    return 30;
  } catch {
    // day 30 does not exist in this month, so it is a 29-day month
    return 29;
  }
}

export type FormatOptions = {
  timeZone?: string;
  /** Arabic-Indic digits (default) or Latin digits. */
  numerals?: 'arabic' | 'latin';
  /** Append "هـ". Default true. */
  era?: boolean;
};

const toArabicDigits = (text: string) => text.replace(/[0-9]/g, (digit) => String.fromCodePoint(0x0660 + Number(digit)));

/** «١٠ رجب ١٤٤٨ هـ» */
export function formatHijri(date: Date, options: FormatOptions = {}): string {
  const { timeZone = DEFAULT_TIME_ZONE, numerals = 'arabic', era = true } = options;
  const hijri = toHijri(date, timeZone);
  const text = `${hijri.day} ${monthName(hijri.month)} ${hijri.year}${era ? ' هـ' : ''}`;
  return numerals === 'arabic' ? toArabicDigits(text) : text;
}

export function today(timeZone: string = DEFAULT_TIME_ZONE): HijriDate {
  return toHijri(new Date(), timeZone);
}

function assertHijri(hijri: HijriDate): void {
  const { year, month, day } = hijri;
  if (!Number.isInteger(year) || year < 1300 || year > 1600) throw new RangeError(`hijri year out of range: ${year}`);
  monthName(month);
  if (!Number.isInteger(day) || day < 1 || day > 30) throw new RangeError(`hijri day out of range: ${day}`);
}

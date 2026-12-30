import { MONTH_NAMES, daysInMonth, formatHijri, monthName, toGregorian, toGregorianParts, toHijri } from '../dist/index.js';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const arabicDigits = (text: string | number) =>
  String(text).replace(/[0-9]/g, (digit) => String.fromCodePoint(0x0660 + Number(digit)));

const gDate = $<HTMLInputElement>('g-date');
const gResult = $('g-result');
const hYear = $<HTMLInputElement>('h-year');
const hMonth = $<HTMLSelectElement>('h-month');
const hDay = $<HTMLSelectElement>('h-day');
const hResult = $('h-result');

function renderToday(): void {
  const now = new Date();
  $('today-hijri').textContent = formatHijri(now);
  $('today-gregorian').textContent = new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Riyadh',
  }).format(now);
}

function renderFromGregorian(): void {
  if (!gDate.value) return;
  const [year, month, day] = gDate.value.split('-').map(Number) as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  const hijri = toHijri(date);
  gResult.textContent = `${arabicDigits(hijri.day)} ${monthName(hijri.month)} ${arabicDigits(hijri.year)} هـ`;
}

function fillDays(): void {
  const year = Number(hYear.value);
  const month = Number(hMonth.value);
  let length: 29 | 30 = 30;
  try {
    length = daysInMonth(year, month);
  } catch {
    length = 30;
  }
  const current = Number(hDay.value) || 1;
  hDay.innerHTML = Array.from({ length }, (_, index) => index + 1)
    .map((day) => `<option value="${day}" ${day === Math.min(current, length) ? 'selected' : ''}>${arabicDigits(day)}</option>`)
    .join('');
}

function renderFromHijri(): void {
  const hijri = { year: Number(hYear.value), month: Number(hMonth.value), day: Number(hDay.value) };
  try {
    const parts = toGregorianParts(hijri);
    const date = toGregorian(hijri);
    const weekday = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', timeZone: 'UTC' }).format(date);
    hResult.textContent = `${weekday} ${arabicDigits(parts.day)}/${arabicDigits(parts.month)}/${arabicDigits(parts.year)} م`;
  } catch {
    hResult.textContent = 'تاريخ غير صالح';
  }
}

hMonth.innerHTML = MONTH_NAMES.map((name, index) => `<option value="${index + 1}">${name}</option>`).join('');
hMonth.value = '7';
gDate.value = new Date().toISOString().slice(0, 10);
fillDays();

$('months').innerHTML = MONTH_NAMES.map(
  (name, index) => `<span class="month">${name} <b>${arabicDigits(daysInMonth(1448, index + 1))}</b></span>`
).join('');

gDate.addEventListener('change', renderFromGregorian);
hYear.addEventListener('change', () => {
  fillDays();
  renderFromHijri();
});
hMonth.addEventListener('change', () => {
  fillDays();
  renderFromHijri();
});
hDay.addEventListener('change', renderFromHijri);

renderToday();
renderFromGregorian();
renderFromHijri();

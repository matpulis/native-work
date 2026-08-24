/**
 * Local-time date helpers for the pickers.
 *
 * Everything here works in the user's own timezone and formats by hand -
 * toISOString() would shift the date across midnight for anyone east or west
 * of UTC, which is the classic date-picker-off-by-one bug.
 */

export interface CalendarDay {
  date: Date;
  day: number;
  iso: string;
  inMonth: boolean;
  isToday: boolean;
}

const pad = (value: number) => String(value).padStart(2, '0');

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toISOTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function toISODateTime(date: Date): string {
  return `${toISODate(date)}T${toISOTime(date)}`;
}

export function parseISODate(value?: string | null): Date | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function parseISOTime(value?: string | null): { hour: number; minute: number } | null {
  if (!value) return null;
  const match = /(\d{1,2}):(\d{2})/.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

export function parseISODateTime(value?: string | null): Date | null {
  const date = parseISODate(value);
  if (!date) return null;
  const time = parseISOTime(value?.split('T')[1] ?? '');
  if (time) date.setHours(time.hour, time.minute, 0, 0);
  return date;
}

export function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function isSameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function addMonths(date: Date, count: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth() + count, 1);
  return next;
}

/** Always six rows, so the sheet never changes height between months. */
export function buildMonth(year: number, month: number, weekStart: 0 | 1): CalendarDay[] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() - weekStart + 7) % 7;
  const start = new Date(year, month, 1 - offset);
  const today = startOfDay(new Date());

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    return {
      date,
      day: date.getDate(),
      iso: toISODate(date),
      inMonth: date.getMonth() === month,
      isToday: isSameDay(date, today),
    };
  });
}

export function weekdayLabels(locale: string | undefined, weekStart: 0 | 1): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: 'narrow' });
  // 2024-01-07 is a Sunday, so this walks a full week from a known anchor.
  return Array.from({ length: 7 }, (_, index) =>
    formatter.format(new Date(2024, 0, 7 + ((index + weekStart) % 7))),
  );
}

export function monthLabel(date: Date, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date);
}

export function formatDate(
  date: Date | null,
  locale: string | undefined,
  options: Intl.DateTimeFormatOptions,
): string {
  if (!date) return '';
  return new Intl.DateTimeFormat(locale, options).format(date);
}

/** Whether the locale's short time format is a 24-hour clock. */
export function localeUses24Hour(locale?: string): boolean {
  const sample = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).format(new Date(2020, 0, 1, 18));
  return !/[APap][Mm]?/.test(sample);
}

export function clampDate(date: Date, min: Date | null, max: Date | null): Date {
  if (min && date < min) return min;
  if (max && date > max) return max;
  return date;
}

export function isBefore(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() < startOfDay(b).getTime();
}

export function isAfter(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() > startOfDay(b).getTime();
}

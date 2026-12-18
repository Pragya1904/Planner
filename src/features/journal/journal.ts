import { addDays, daysInMonth, weekday, type DayKey } from '@core/dates/day';
import type { Entity } from '@core/data/Repository';

export const GOOD_THINGS = 3;

export interface JournalDay extends Entity {
  good: string[];
  text: string;
}

export interface Draft {
  good: string[];
  text: string;
}

export const toDraft = (entry: JournalDay | undefined): Draft => ({
  good: Array.from({ length: GOOD_THINGS }, (_, index) => entry?.good[index] ?? ''),
  text: entry?.text ?? '',
});

export const hasContent = ({ good, text }: Draft): boolean =>
  [...good, text].some((value) => value.trim() !== '');

export const sameDraft = (a: Draft, b: Draft): boolean => JSON.stringify(a) === JSON.stringify(b);

export const firstOfMonth = (day: DayKey): DayKey => `${day.slice(0, 7)}-01`;

export const previousMonth = (month: DayKey): DayKey => firstOfMonth(addDays(month, -1));

export const nextMonth = (month: DayKey): DayKey => addDays(month, daysInMonth(month));

/** The days of a month, with gaps before the first so that weeks start on Monday. */
export const monthCells = (month: DayKey): (DayKey | null)[] => [
  ...Array<null>(weekday(month)).fill(null),
  ...Array.from({ length: daysInMonth(month) }, (_, index) => addDays(month, index)),
];

const format = (day: DayKey, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-AU', { ...options, timeZone: 'UTC' }).format(
    new Date(`${day}T00:00:00Z`),
  );

export const monthName = (month: DayKey) => format(month, { month: 'long', year: 'numeric' });

export const dayName = (day: DayKey) =>
  format(day, { weekday: 'short', day: 'numeric', month: 'short' });

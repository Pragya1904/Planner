import type { ActivityDay } from '@core/activity/activity';
import { addDays, startOfWeek, type DayKey } from '@core/dates/day';

export const WEEKS = 38;

export interface Cell {
  day: DayKey;
  /** 0 nothing, 4 every habit of that day. */
  level: number;
}

export function levelFor(record: ActivityDay | undefined): number {
  const { done = 0, due = 0 } = record?.habits ?? {};
  if (done === 0 || due === 0) return 0;
  return Math.max(1, Math.floor((Math.min(done, due) / due) * 4));
}

/** One column per week, Monday first, ending with the current week; future days are left out. */
export function grid(days: ActivityDay[], today: DayKey, weeks = WEEKS): Cell[][] {
  const records = new Map(days.map((day) => [day.id, day]));
  const first = addDays(startOfWeek(today), -7 * (weeks - 1));

  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, index) => addDays(first, week * 7 + index))
      .filter((day) => day <= today)
      .map((day) => ({ day, level: levelFor(records.get(day)) })),
  );
}

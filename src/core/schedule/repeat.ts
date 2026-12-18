import {
  addDays,
  dayOfMonth,
  daysBetween,
  daysInMonth,
  monthsBetween,
  weekday,
  type DayKey,
} from '../dates/day';

export type Repeat =
  | { type: 'daily' }
  | { type: 'weekdays'; days: number[] }
  | { type: 'interval'; every: number; unit: 'day' | 'week' | 'month' }
  | { type: 'weekly'; times: number };

/** A repeat rule and the day it took effect. Keeping old rules keeps past records correct. */
export interface Schedule {
  from: DayKey;
  repeat: Repeat;
}

type Rules = {
  [Type in Repeat['type']]: (
    repeat: Extract<Repeat, { type: Type }>,
    from: DayKey,
    day: DayKey,
  ) => boolean;
};

/** One strategy per kind of repeat: does it fall on this day? */
const RULES: Rules = {
  daily: () => true,
  weekdays: ({ days }, _, day) => days.includes(weekday(day)),
  // Any day of the week may count towards the weekly number.
  weekly: () => true,
  interval: ({ every, unit }, from, day) => {
    if (unit === 'day') return daysBetween(from, day) % every === 0;
    if (unit === 'week') return daysBetween(from, day) % (every * 7) === 0;
    // Months without the starting day use their last day instead.
    const wanted = Math.min(dayOfMonth(from), daysInMonth(day));
    return monthsBetween(from, day) % every === 0 && dayOfMonth(day) === wanted;
  },
};

export const scheduleOn = (schedules: Schedule[], day: DayKey): Schedule | undefined =>
  schedules.findLast((schedule) => schedule.from <= day);

export function fallsOn(schedules: Schedule[], day: DayKey): boolean {
  const schedule = scheduleOn(schedules, day);
  if (!schedule) return false;
  const rule = RULES[schedule.repeat.type] as (r: Repeat, from: DayKey, day: DayKey) => boolean;
  return rule(schedule.repeat, schedule.from, day);
}

const MAX_DAYS = 366 * 50;

/**
 * The final day of something that ends after a number of repeats. A day it falls on counts as one
 * repeat; for "times a week", each week counts as one.
 */
export function finalDay(
  schedules: Schedule[],
  start: DayKey,
  endAfter: number | undefined,
): DayKey | undefined {
  if (endAfter === undefined) return undefined;
  let count = 0;
  let day = start;
  for (let index = 0; index < MAX_DAYS; index += 1, day = addDays(day, 1)) {
    const weekly = scheduleOn(schedules, day)?.repeat.type === 'weekly';
    if (weekly ? weekday(day) === 6 : fallsOn(schedules, day)) count += 1;
    if (count >= endAfter) return day;
  }
  return undefined;
}

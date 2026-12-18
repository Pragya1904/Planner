import {
  addDays,
  dayOfMonth,
  daysBetween,
  daysInMonth,
  monthsBetween,
  weekday,
  type DayKey,
} from '@core/dates/day';
import type { Habit, Repeat, Schedule } from './habit';

type Rules = {
  [Type in Repeat['type']]: (
    repeat: Extract<Repeat, { type: Type }>,
    from: DayKey,
    day: DayKey,
  ) => boolean;
};

/** One strategy per kind of repeat: is the habit scheduled on this day? */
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

export function isScheduled(habit: Habit, day: DayKey): boolean {
  const schedule = scheduleOn(habit.schedules, day);
  if (!schedule) return false;
  const rule = RULES[schedule.repeat.type] as (r: Repeat, from: DayKey, day: DayKey) => boolean;
  return rule(schedule.repeat, schedule.from, day);
}

const MAX_DAYS = 366 * 50;

/**
 * The final day of a habit that ends after a number of repeats. A scheduled day counts as one repeat;
 * for "times a week" habits, each week counts as one.
 */
export function lastDay(habit: Habit): DayKey | undefined {
  if (habit.endAfter === undefined) return undefined;
  let count = 0;
  let day = habit.createdOn;
  for (let index = 0; index < MAX_DAYS; index += 1, day = addDays(day, 1)) {
    const weekly = scheduleOn(habit.schedules, day)?.repeat.type === 'weekly';
    if (weekly ? weekday(day) === 6 : isScheduled(habit, day)) count += 1;
    if (count >= habit.endAfter) return day;
  }
  return undefined;
}

export function isFinished(habit: Habit, today: DayKey): boolean {
  const last = lastDay(habit);
  return last !== undefined && today > last;
}

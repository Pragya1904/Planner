import type { DayKey } from '@core/dates/day';
import { fallsOn, finalDay } from '@core/schedule/repeat';
import type { Habit } from './habit';

export { scheduleOn } from '@core/schedule/repeat';

export const isScheduled = (habit: Habit, day: DayKey): boolean => fallsOn(habit.schedules, day);

/** The final day of a habit that ends after a number of repeats. */
export const lastDay = (habit: Habit): DayKey | undefined =>
  finalDay(habit.schedules, habit.createdOn, habit.endAfter);

export function isFinished(habit: Habit, today: DayKey): boolean {
  const last = lastDay(habit);
  return last !== undefined && today > last;
}

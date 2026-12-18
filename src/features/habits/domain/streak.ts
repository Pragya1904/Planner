import { addDays, startOfWeek, type DayKey } from '@core/dates/day';
import { currentRepeat, type Habit } from './habit';
import { isScheduled, lastDay, scheduleOn } from './repeat';

export interface Streak {
  length: number;
  unit: 'day' | 'week';
}

/**
 * Scheduled repeats completed in a row. Days off never break it, and neither does a today (or, for
 * weekly habits, a week) that is still open.
 */
export function streakOf(habit: Habit, done: Set<DayKey>, today: DayKey): Streak {
  const last = lastDay(habit);
  const end = last !== undefined && last < today ? last : today;
  const repeat = currentRepeat(habit);
  return repeat.type === 'weekly'
    ? { length: weekStreak(habit.createdOn, end, today, repeat.times, done), unit: 'week' }
    : { length: dayStreak(habit, end, today, done), unit: 'day' };
}

function dayStreak(habit: Habit, end: DayKey, today: DayKey, done: Set<DayKey>): number {
  let run = 0;
  for (let day = habit.createdOn; day <= end; day = addDays(day, 1)) {
    // Days from a times-a-week period count when done, but missing one breaks nothing.
    const optional = scheduleOn(habit.schedules, day)?.repeat.type === 'weekly';
    if (!optional && !isScheduled(habit, day)) continue;
    if (done.has(day)) run += 1;
    else if (!optional && day !== today) run = 0;
  }
  return run;
}

function weekStreak(
  createdOn: DayKey,
  end: DayKey,
  today: DayKey,
  times: number,
  done: Set<DayKey>,
): number {
  let run = 0;
  for (let week = startOfWeek(createdOn); week <= end; week = addDays(week, 7)) {
    const count = [0, 1, 2, 3, 4, 5, 6].filter((offset) => done.has(addDays(week, offset))).length;
    if (count >= times) run += 1;
    else if (week !== startOfWeek(today)) run = 0;
  }
  return run;
}

import { startOfWeek, type DayKey } from '@core/dates/day';
import { currentRepeat, type Habit, type HabitDay } from '../domain/habit';
import { isScheduled } from '../domain/repeat';
import { doneDays } from './habitService';

const doneThisWeek = (habit: Habit, days: HabitDay[], today: DayKey) =>
  [...doneDays(days, habit.id)].filter((day) => day >= startOfWeek(today) && day <= today);

/** Should the habit be offered today? A weekly habit drops off once its number is reached. */
export function isDue(habit: Habit, days: HabitDay[], today: DayKey): boolean {
  const repeat = currentRepeat(habit);
  if (repeat.type !== 'weekly') return isScheduled(habit, today);
  const done = doneThisWeek(habit, days, today);
  return done.includes(today) || done.length < repeat.times;
}

export function describeHabit(habit: Habit, days: HabitDay[], today: DayKey): string {
  const repeat = currentRepeat(habit);
  return [
    habit.time,
    repeat.type === 'weekly' &&
      `${doneThisWeek(habit, days, today).length} of ${repeat.times} this week`,
  ]
    .filter(Boolean)
    .join(' · ');
}

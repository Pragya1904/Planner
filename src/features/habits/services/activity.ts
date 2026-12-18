import { XP, type Change } from '@core/activity/activity';
import type { DayKey } from '@core/dates/day';
import type { Habit, HabitDay } from '../domain/habit';
import { isScheduled } from '../domain/repeat';

const key = (id: string) => `habit:${id}`;

/** Today's XP from habits. Only habits that still exist can have XP taken back. */
export function todayChange(habits: Habit[], due: Habit[], log: HabitDay, streak: number): Change {
  const done = (id: string) => log.entries[id]?.done ?? false;
  const doneDue = due.filter((habit) => done(habit.id)).length;
  const allDone = due.length > 0 && doneDue === due.length;

  return {
    set: Object.fromEntries([
      ...habits.filter((habit) => done(habit.id)).map((habit) => [key(habit.id), XP.habit]),
      ...(allDone ? [['bonus', XP.bonus]] : []),
    ]),
    clear: [
      ...habits.filter((habit) => !done(habit.id)).map((habit) => key(habit.id)),
      ...(due.length > 0 && !allDone ? ['bonus'] : []),
    ],
    habits: { done: doneDue, due: due.length },
    streak,
  };
}

/** XP for days logged before the activity record existed. */
export function historyChanges(
  habits: Habit[],
  days: HabitDay[],
  today: DayKey,
): [DayKey, Change][] {
  return days
    .filter((day) => day.id < today)
    .map((day) => {
      const done = Object.keys(day.entries).filter((id) => day.entries[id]?.done);
      const due = habits.filter(
        (habit) => isScheduled(habit, day.id) && !(habit.removedOn && habit.removedOn <= day.id),
      );
      const doneDue = due.filter((habit) => done.includes(habit.id)).length;
      const set = Object.fromEntries(done.map((id) => [key(id), XP.habit as number]));
      if (due.length > 0 && doneDue === due.length) set.bonus = XP.bonus;
      return [day.id, { set, habits: { done: doneDue, due: due.length } }];
    });
}

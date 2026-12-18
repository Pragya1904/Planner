import type { AgendaItem } from '@core/agenda/agenda';
import type { DayKey } from '@core/dates/day';
import { toMinutes, toTime } from '@core/dates/time';
import type { Habit, HabitDay } from '../domain/habit';
import { isScheduled, lastDay } from '../domain/repeat';

/** Habits with a time, on the days they are scheduled. */
export function habitItems(habits: Habit[], logs: HabitDay[], days: DayKey[]): AgendaItem[] {
  return habits.flatMap((habit) => {
    const start = habit.time;
    if (!start) return [];
    const last = lastDay(habit);
    const length = habit.kind === 'minutes' ? habit.target : 30;

    return days
      .filter(
        (day) =>
          isScheduled(habit, day) &&
          (last === undefined || day <= last) &&
          (habit.removedOn === undefined || day < habit.removedOn),
      )
      .map((day) => ({
        id: `habit:${habit.id}:${day}`,
        sourceId: habit.id,
        day,
        kind: 'habit' as const,
        title: `${habit.emoji} ${habit.title}`,
        colour: habit.colour,
        start,
        end: toTime(toMinutes(start) + length),
        done: logs.find((log) => log.id === day)?.entries[habit.id]?.done ?? false,
      }));
  });
}

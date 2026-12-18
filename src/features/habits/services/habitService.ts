import type { DayKey } from '@core/dates/day';
import {
  currentRepeat,
  pickColour,
  type Habit,
  type HabitDay,
  type HabitDetails,
} from '../domain/habit';

export function createHabit(
  { repeat, ...details }: HabitDetails,
  existing: Habit[],
  today: DayKey,
  id: string,
): Habit {
  return {
    ...details,
    id,
    schemaVersion: 1,
    colour: pickColour(existing.filter((h) => !h.removedOn).map((h) => h.colour)),
    createdOn: today,
    schedules: [{ from: today, repeat }],
  };
}

export function editHabit(
  habit: Habit,
  { repeat, ...details }: HabitDetails,
  today: DayKey,
): Habit {
  const changed = JSON.stringify(currentRepeat(habit)) !== JSON.stringify(repeat);
  const schedules = changed
    ? [...habit.schedules.filter((s) => s.from < today), { from: today, repeat }]
    : habit.schedules;
  return { ...habit, ...details, schedules };
}

export const emptyDay = (id: DayKey): HabitDay => ({ id, schemaVersion: 1, entries: {} });

export function logAmount(day: HabitDay, habit: Habit, amount: number): HabitDay {
  const value = Math.max(0, amount);
  const entry = { amount: value, done: value >= habit.target };
  return { ...day, entries: { ...day.entries, [habit.id]: entry } };
}

export const doneDays = (days: HabitDay[], habitId: string): Set<DayKey> =>
  new Set(days.filter((day) => day.entries[habitId]?.done).map((day) => day.id));

/** The days that change when a habit's history is deleted. */
export function withoutHistory(days: HabitDay[], habitId: string): HabitDay[] {
  return days
    .filter((day) => habitId in day.entries)
    .map((day) => {
      const entries = { ...day.entries };
      delete entries[habitId];
      return { ...day, entries };
    });
}

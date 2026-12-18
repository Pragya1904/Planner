import type { DayKey } from '@core/dates/day';
import type { Entity } from '@core/data/Repository';
import type { Colour } from '@core/colours';
import type { Repeat, Schedule } from '@core/schedule/repeat';

export { COLOURS, pickColour, type Colour } from '@core/colours';
export type { Repeat, Schedule } from '@core/schedule/repeat';

/** What the user chooses in the form. */
export interface HabitDetails {
  title: string;
  emoji: string;
  kind: 'tick' | 'count' | 'minutes';
  target: number;
  unit: string;
  repeat: Repeat;
  /** HH:MM, for display and ordering only. */
  time?: string;
  /** Number of scheduled repeats after which the habit is complete. Absent means never. */
  endAfter?: number;
}

export interface Habit extends Entity, Omit<HabitDetails, 'repeat'> {
  colour: Colour;
  createdOn: DayKey;
  schedules: Schedule[];
  /** Set when the habit was removed but its history kept. */
  removedOn?: DayKey;
}

export interface Entry {
  amount: number;
  done: boolean;
}

/** Everything logged for habits on one day; its id is the day. */
export interface HabitDay extends Entity {
  entries: Record<string, Entry>;
}

export const currentRepeat = (habit: Habit): Repeat =>
  habit.schedules.at(-1)?.repeat ?? { type: 'daily' };

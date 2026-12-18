import type { DayKey } from '@core/dates/day';
import type { Entity } from '@core/data/Repository';

export const COLOURS = ['sky', 'peach', 'lavender', 'sage', 'sand', 'blush'] as const;
export type Colour = (typeof COLOURS)[number];

export type Repeat =
  | { type: 'daily' }
  | { type: 'weekdays'; days: number[] }
  | { type: 'interval'; every: number; unit: 'day' | 'week' | 'month' }
  | { type: 'weekly'; times: number };

/** A repeat rule and the day it took effect. Keeping old rules keeps past streaks correct. */
export interface Schedule {
  from: DayKey;
  repeat: Repeat;
}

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

/** A random colour among those used least, so that colours stay varied. */
export function pickColour(used: Colour[], random: () => number = Math.random): Colour {
  const counts = COLOURS.map((colour) => used.filter((other) => other === colour).length);
  const fewest = Math.min(...counts);
  const candidates = COLOURS.filter((_, index) => counts[index] === fewest);
  return candidates[Math.floor(random() * candidates.length)] ?? COLOURS[0];
}

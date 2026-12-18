import type { DayKey } from '../dates/day';
import type { Entity } from '../data/Repository';

export const XP = {
  habit: 10,
  bonus: 20,
  water: 10,
  todo: 5,
  steps: 10,
  journal: 10,
  mood: 5,
  sleep: 5,
  breathing: 5,
} as const;

/**
 * What was achieved on one day; its id is the day. Features write it and gamification reads it, so
 * neither needs to know about the other.
 */
export interface ActivityDay extends Entity {
  /** XP by source, such as "habit:<id>", "bonus", "water" or "todo:<id>". */
  entries: Record<string, number>;
  habits?: { done: number; due: number };
  /** Longest habit streak reached that day. */
  streak?: number;
}

export interface Change {
  set?: Record<string, number>;
  /** Sources to take back, for example after unticking. */
  clear?: string[];
  habits?: ActivityDay['habits'];
  streak?: number;
}

export const emptyActivity = (id: DayKey): ActivityDay => ({ id, schemaVersion: 1, entries: {} });

/** Returns the day after the change, or the very same object when nothing differs. */
export function applyChange(day: ActivityDay, change: Change): ActivityDay {
  const entries = { ...day.entries, ...change.set };
  for (const key of change.clear ?? []) delete entries[key];
  const next: ActivityDay = { ...day, entries };
  if (change.habits) next.habits = change.habits;
  if (change.streak !== undefined) next.streak = Math.max(change.streak, day.streak ?? 0);

  return signature(next) === signature(day) ? day : next;
}

/** Fills in a past day without changing anything already recorded. */
export function backfill(day: ActivityDay, change: Change): ActivityDay {
  return applyChange(day, {
    set: Object.fromEntries(
      Object.entries(change.set ?? {}).filter(([key]) => !(key in day.entries)),
    ),
    habits: day.habits ? undefined : change.habits,
  });
}

const signature = ({ entries, habits, streak }: ActivityDay) =>
  JSON.stringify([
    Object.entries(entries).sort(([a], [b]) => a.localeCompare(b)),
    habits && [habits.done, habits.due],
    streak ?? 0,
  ]);

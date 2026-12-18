import type { ActivityDay } from '@core/activity/activity';

/** Some entries can be negative, such as outside food, but a day never counts below zero. */
export const dayXp = (day: ActivityDay): number =>
  Math.max(
    0,
    Object.values(day.entries).reduce((sum, value) => sum + value, 0),
  );

export const totalXp = (days: ActivityDay[]): number =>
  days.reduce((sum, day) => sum + dayXp(day), 0);

/** XP needed to get from a level to the next; each level asks a little more. */
export const xpToNext = (level: number): number => 50 + (level - 1) * 25;

export interface Level {
  level: number;
  /** XP gathered towards the next level. */
  into: number;
  needed: number;
}

export function levelOf(total: number): Level {
  let level = 1;
  let into = Math.max(0, total);
  while (into >= xpToNext(level)) {
    into -= xpToNext(level);
    level += 1;
  }
  return { level, into, needed: xpToNext(level) };
}

const STAGES = [
  [12, 'Wildwood'],
  [8, 'Blossom tree'],
  [5, 'Young tree'],
  [3, 'Sapling'],
  [1, 'Seedling'],
] as const;

export const stageOf = (level: number): string => STAGES.find(([from]) => level >= from)![1];

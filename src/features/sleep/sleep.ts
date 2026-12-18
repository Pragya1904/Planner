import { addDays, type DayKey } from '@core/dates/day';
import type { Entity } from '@core/data/Repository';

export const MAX_HOURS = 12;
export const DEFAULT_TARGET = 8;

/** Sleep for the night before; the id is the day you woke up. */
export interface SleepDay extends Entity {
  hours: number;
}

export interface SleepSettings extends Entity {
  target: number;
}

/** Whole and half hours between 0 and the maximum. */
export const roundHours = (value: number): number =>
  Math.min(MAX_HOURS, Math.max(0, Math.round(value * 2) / 2 || 0));

/** The moon travels a half circle: the left end is no sleep, the right end the maximum. */
export function hoursFromPoint(dx: number, dy: number): number {
  const angle = Math.atan2(Math.max(0, -dy), dx);
  return roundHours((1 - angle / Math.PI) * MAX_HOURS);
}

export const formatHours = (hours: number): string =>
  `${Math.floor(hours)}h${hours % 1 ? ' 30m' : ''}`;

export function restMessage(hours: number, target: number): string {
  if (hours === 0) return 'Drag the moon';
  return hours >= target ? 'Well rested' : `${formatHours(target - hours)} short of ${target}h`;
}

export const lastWeek = (days: SleepDay[], today: DayKey) =>
  Array.from({ length: 7 }, (_, index) => {
    const day = addDays(today, index - 6);
    return { day, hours: days.find((item) => item.id === day)?.hours ?? 0 };
  });

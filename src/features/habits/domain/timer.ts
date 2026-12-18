import type { DayKey } from '@core/dates/day';

export interface Timer {
  /** When it was started, in milliseconds. */
  since: number;
  /** Minutes already logged at that moment. */
  base: number;
  day: DayKey;
}

/** Worked out from the clock, so a sleeping or background tab loses no time. */
export const timedMinutes = (timer: Timer, now: number): number =>
  timer.base + Math.floor((now - timer.since) / 60_000);

export function elapsedLabel(timer: Timer, now: number): string {
  const seconds = Math.max(0, Math.floor((now - timer.since) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

import type { Entity } from '@core/data/Repository';

export const LENGTHS = [1, 3, 5];
export const BREATH_SECONDS = 4;

/** Finished sessions for one day. */
export interface BreathingDay extends Entity {
  sessions: number;
  minutes: number;
}

export interface Session {
  minutes: number;
  startedAt: number;
}

export const secondsLeft = ({ minutes, startedAt }: Session, now: number): number =>
  Math.max(0, Math.ceil(minutes * 60 - (now - startedAt) / 1000));

export const breathPhase = ({ startedAt }: Session, now: number): 'in' | 'out' =>
  Math.floor((now - startedAt) / 1000 / BREATH_SECONDS) % 2 === 0 ? 'in' : 'out';

export const formatClock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

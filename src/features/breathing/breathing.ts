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
  /** Set while the session is paused. */
  pausedAt?: number;
}

/** Time spent breathing, leaving out pauses. */
const elapsed = ({ startedAt, pausedAt }: Session, now: number) => (pausedAt ?? now) - startedAt;

export const pause = (session: Session, now: number): Session => ({ ...session, pausedAt: now });

export const resume = ({ pausedAt, startedAt, minutes }: Session, now: number): Session => ({
  minutes,
  startedAt: startedAt + (now - (pausedAt ?? now)),
});

export const secondsLeft = (session: Session, now: number): number =>
  Math.max(0, Math.ceil(session.minutes * 60 - elapsed(session, now) / 1000));

export const breathPhase = (session: Session, now: number): 'in' | 'out' =>
  Math.floor(elapsed(session, now) / 1000 / BREATH_SECONDS) % 2 === 0 ? 'in' : 'out';

export const formatClock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

import type { Habit, Repeat } from './habit';

/** A habit for tests; 2026-12-14 is a Monday. */
export const habit = (
  repeat: Repeat = { type: 'daily' },
  createdOn = '2026-12-14',
  overrides: Partial<Habit> = {},
): Habit => ({
  id: 'h1',
  schemaVersion: 1,
  title: 'Read',
  emoji: '📖',
  colour: 'sky',
  kind: 'tick',
  target: 1,
  unit: '',
  createdOn,
  schedules: [{ from: createdOn, repeat }],
  ...overrides,
});

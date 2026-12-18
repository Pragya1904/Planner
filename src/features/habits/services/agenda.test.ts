import { describe, expect, it } from 'vitest';
import { habit } from '../domain/testHabit';
import { habitItems } from './agenda';

const days = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17'];

describe('habits on the calendar', () => {
  it('leaves out habits without a time', () => {
    expect(habitItems([habit()], [], days)).toEqual([]);
  });

  it('shows scheduled days with their length and whether they were done', () => {
    const run = habit({ type: 'weekdays', days: [0, 2] }, '2026-12-14', {
      time: '06:00',
      kind: 'minutes',
      target: 45,
    });
    const logs = [
      { id: '2026-12-14', schemaVersion: 1, entries: { h1: { amount: 45, done: true } } },
    ];

    expect(habitItems([run], logs, days)).toMatchObject([
      { day: '2026-12-14', start: '06:00', end: '06:45', done: true },
      { day: '2026-12-16', done: false },
    ]);
  });

  it('stops after the last repeat, and from the day a habit was removed', () => {
    const ended = habit({ type: 'daily' }, '2026-12-14', { time: '07:00', endAfter: 2 });
    const removed = habit({ type: 'daily' }, '2026-12-14', {
      time: '07:00',
      removedOn: '2026-12-15',
    });

    expect(habitItems([ended], [], days).map((item) => item.day)).toEqual(days.slice(0, 2));
    expect(habitItems([removed], [], days).map((item) => item.day)).toEqual(days.slice(0, 1));
  });
});

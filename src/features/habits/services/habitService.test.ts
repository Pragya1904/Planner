import { describe, expect, it } from 'vitest';
import { habit } from '../domain/testHabit';
import { createHabit, editHabit, emptyDay, logAmount, withoutHistory } from './habitService';

const details = {
  title: 'Gym',
  emoji: '🏋️',
  kind: 'tick' as const,
  target: 1,
  unit: '',
  repeat: { type: 'daily' as const },
};

describe('habit service', () => {
  it('creates a habit with a colour and a first schedule', () => {
    const created = createHabit(details, [], '2026-12-19', 'x');
    expect(created.colour).toBeTruthy();
    expect(created.schedules).toEqual([{ from: '2026-12-19', repeat: { type: 'daily' } }]);
  });

  it('adds a schedule only when the repeat changes, keeping colour and start', () => {
    const original = habit();
    expect(editHabit(original, { ...details }, '2026-12-19').schedules).toHaveLength(1);

    const repeat = { type: 'weekly' as const, times: 2 };
    const edited = editHabit(original, { ...details, repeat }, '2026-12-19');

    expect(edited.schedules).toEqual([original.schedules[0], { from: '2026-12-19', repeat }]);
    expect(edited.colour).toBe(original.colour);
    expect(edited.createdOn).toBe(original.createdOn);
  });

  it('marks an entry done when the target is reached, never below zero', () => {
    const pages = habit(undefined, undefined, { kind: 'count', target: 20 });
    const day = emptyDay('2026-12-19');
    expect(logAmount(day, pages, 19).entries.h1).toEqual({ amount: 19, done: false });
    expect(logAmount(day, pages, 20).entries.h1).toEqual({ amount: 20, done: true });
    expect(logAmount(day, pages, -3).entries.h1).toEqual({ amount: 0, done: false });
  });

  it('removes only the chosen habit from history', () => {
    const day = { ...emptyDay('2026-12-19'), entries: { h1: { amount: 1, done: true } } };
    const other = { ...emptyDay('2026-12-18'), entries: { h2: { amount: 1, done: true } } };
    expect(withoutHistory([day, other], 'h1')).toEqual([emptyDay('2026-12-19')]);
  });
});

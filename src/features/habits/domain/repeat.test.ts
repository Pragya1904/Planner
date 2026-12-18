import { describe, expect, it } from 'vitest';
import { pickColour, COLOURS } from './habit';
import { isFinished, isScheduled, lastDay } from './repeat';
import { habit } from './testHabit';

const scheduled = (h: ReturnType<typeof habit>, ...days: string[]) =>
  days.map((day) => isScheduled(h, day));

describe('repeat rules', () => {
  it('is never scheduled before the habit exists', () => {
    expect(scheduled(habit(), '2026-12-13', '2026-12-14')).toEqual([false, true]);
  });

  it('follows chosen weekdays', () => {
    const h = habit({ type: 'weekdays', days: [0, 4] });
    expect(scheduled(h, '2026-12-14', '2026-12-15', '2026-12-18')).toEqual([true, false, true]);
  });

  it('repeats every N days and weeks across a year end', () => {
    const days = habit({ type: 'interval', every: 3, unit: 'day' }, '2026-12-30');
    expect(scheduled(days, '2026-12-31', '2027-01-02', '2027-01-05')).toEqual([false, true, true]);
    const weeks = habit({ type: 'interval', every: 2, unit: 'week' });
    expect(scheduled(weeks, '2026-12-21', '2026-12-28')).toEqual([false, true]);
  });

  it('uses the last day of months that are too short', () => {
    const h = habit({ type: 'interval', every: 1, unit: 'month' }, '2027-01-31');
    expect(scheduled(h, '2027-02-27', '2027-02-28', '2027-03-28', '2027-03-31')).toEqual([
      false,
      true,
      false,
      true,
    ]);
    expect(isScheduled(h, '2028-02-29')).toBe(true);
  });

  it('applies an edited repeat only from the day it changed', () => {
    const h = habit();
    h.schedules.push({ from: '2026-12-21', repeat: { type: 'weekdays', days: [2] } });
    expect(scheduled(h, '2026-12-20', '2026-12-21', '2026-12-23')).toEqual([true, false, true]);
  });

  it('ends after the chosen number of scheduled repeats', () => {
    const h = habit({ type: 'weekdays', days: [0] }, '2026-12-14', { endAfter: 3 });
    expect(lastDay(h)).toBe('2026-12-28');
    expect(isFinished(h, '2026-12-28')).toBe(false);
    expect(isFinished(h, '2026-12-29')).toBe(true);
  });

  it('counts weeks for times-a-week habits', () => {
    const h = habit({ type: 'weekly', times: 3 }, '2026-12-16', { endAfter: 2 });
    expect(lastDay(h)).toBe('2026-12-27');
  });

  it('never ends without a number of repeats', () => {
    expect(isFinished(habit(), '2099-01-01')).toBe(false);
  });
});

describe('pickColour', () => {
  it('chooses among the least used colours', () => {
    const used = COLOURS.filter((colour) => colour !== 'sage');
    expect(pickColour([...used], () => 0.99)).toBe('sage');
    expect(pickColour([], () => 0)).toBe(COLOURS[0]);
  });
});

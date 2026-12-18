import { describe, expect, it } from 'vitest';
import { addDays } from '@core/dates/day';
import { streakOf } from './streak';
import { habit } from './testHabit';

const range = (from: string, count: number) =>
  Array.from({ length: count }, (_, index) => addDays(from, index));
const length = (h: ReturnType<typeof habit>, done: string[], today: string) =>
  streakOf(h, new Set(done), today).length;

describe('streaks', () => {
  it('starts at zero and counts the first day once done', () => {
    expect(length(habit(), [], '2026-12-14')).toBe(0);
    expect(length(habit(), ['2026-12-14'], '2026-12-14')).toBe(1);
  });

  it('survives an unfinished today but not a missed day', () => {
    const done = ['2026-12-14', '2026-12-15'];
    expect(length(habit(), done, '2026-12-16')).toBe(2);
    expect(length(habit(), done, '2026-12-17')).toBe(0);
  });

  it.each([
    ['a year end', '2026-12-29'],
    ['a leap day', '2028-02-26'],
    ['daylight saving ending', '2027-04-01'],
    ['daylight saving starting', '2027-10-01'],
  ])('runs across %s', (_, start) => {
    const done = range(start, 6);
    expect(length(habit(undefined, start), done, done.at(-1)!)).toBe(6);
  });

  it('ignores days that are not scheduled', () => {
    const h = habit({ type: 'weekdays', days: [0, 4] });
    expect(length(h, ['2026-12-14', '2026-12-18', '2026-12-21'], '2026-12-23')).toBe(3);
  });

  it('counts weeks for times-a-week habits, leaving the current week open', () => {
    const h = habit({ type: 'weekly', times: 2 });
    const twoWeeks = ['2026-12-14', '2026-12-20', '2026-12-22', '2026-12-23'];
    expect(streakOf(h, new Set(twoWeeks), '2026-12-28')).toEqual({ length: 2, unit: 'week' });
    expect(length(h, ['2026-12-14', '2026-12-15', '2026-12-22'], '2027-01-05')).toBe(0);
  });

  it('keeps its final value after the habit has ended', () => {
    const h = habit(undefined, '2026-12-14', { endAfter: 3 });
    expect(length(h, range('2026-12-14', 3), '2027-03-01')).toBe(3);
  });

  it('is kept when the repeat is edited', () => {
    const h = habit();
    h.schedules.push({ from: '2026-12-17', repeat: { type: 'weekdays', days: [0] } });
    expect(length(h, [...range('2026-12-14', 3), '2026-12-21'], '2026-12-22')).toBe(4);
  });
});

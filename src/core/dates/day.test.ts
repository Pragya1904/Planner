import { describe, expect, it } from 'vitest';
import {
  addDays,
  daysBetween,
  daysInMonth,
  monthsBetween,
  startOfWeek,
  toDayKey,
  weekday,
} from './day';

describe('day arithmetic', () => {
  it('uses the local calendar date right up to midnight', () => {
    expect(toDayKey(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
    expect(toDayKey(new Date(2027, 0, 1, 0, 0))).toBe('2027-01-01');
  });

  it.each([
    ['month end', '2027-01-31', '2027-02-01'],
    ['year end', '2026-12-31', '2027-01-01'],
    ['leap day', '2028-02-28', '2028-02-29'],
    ['Australian daylight saving ends', '2027-04-03', '2027-04-04'],
    ['Australian daylight saving starts', '2027-10-02', '2027-10-03'],
  ])('steps over the %s', (_, from, to) => {
    expect(addDays(from, 1)).toBe(to);
    expect(daysBetween(from, to)).toBe(1);
  });

  it('starts weeks on Monday', () => {
    expect(weekday('2026-12-21')).toBe(0);
    expect(weekday('2026-12-20')).toBe(6);
    expect(startOfWeek('2026-12-20')).toBe('2026-12-14');
    expect(startOfWeek('2026-12-14')).toBe('2026-12-14');
  });

  it('knows month lengths and distances', () => {
    expect(daysInMonth('2027-02-10')).toBe(28);
    expect(daysInMonth('2028-02-10')).toBe(29);
    expect(monthsBetween('2026-11-30', '2027-02-01')).toBe(3);
  });
});

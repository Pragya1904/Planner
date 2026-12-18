import type { DayKey } from '@core/dates/day';

export const formatDay = (day: DayKey, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-AU', { ...options, timeZone: 'UTC' }).format(
    new Date(`${day}T00:00:00Z`),
  );

export const hourLabel = (hour: number): string =>
  hour % 12 === 0
    ? hour % 24 === 0
      ? '12 am'
      : 'Noon'
    : `${hour % 12} ${hour < 12 ? 'am' : 'pm'}`;

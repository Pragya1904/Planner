import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { parseFeed } from './ics';

const calendar = (...lines: string[]) =>
  ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//test//EN', ...lines, 'END:VCALENDAR'].join('\r\n');

const event = (uid: string, ...lines: string[]) => [
  'BEGIN:VEVENT',
  `UID:${uid}`,
  `SUMMARY:${uid}`,
  ...lines,
  'END:VEVENT',
];

const times = (text: string, ...days: string[]) =>
  parseFeed(text)
    .on(days)
    .map(({ title, day, start, end }) => [title, day, start, end]);

describe('iCalendar feeds', () => {
  const zone = process.env.TZ;
  beforeAll(() => {
    process.env.TZ = 'Australia/Sydney';
  });
  afterAll(() => {
    process.env.TZ = zone;
  });

  it('shows UTC times in local time, on the right day, across daylight saving', () => {
    const text = calendar(
      // 22:30 UTC is 09:30 the next day in Sydney in summer (+11) and 08:30 in winter (+10).
      ...event('summer', 'DTSTART:20261218T223000Z', 'DTEND:20261218T233000Z'),
      ...event('winter', 'DTSTART:20260618T223000Z', 'DTEND:20260618T233000Z'),
    );

    expect(times(text, '2026-12-19', '2026-06-19')).toEqual([
      ['summer', '2026-12-19', '09:30', '10:30'],
      ['winter', '2026-06-19', '08:30', '09:30'],
    ]);
  });

  it('keeps whole days on their own dates, without the end date', () => {
    const text = calendar(
      ...event('trip', 'DTSTART;VALUE=DATE:20261231', 'DTEND;VALUE=DATE:20270102'),
    );

    expect(times(text, '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02')).toEqual([
      ['trip', '2026-12-31', undefined, undefined],
      ['trip', '2027-01-01', undefined, undefined],
    ]);
  });

  it('splits an overnight event over the days it covers', () => {
    const text = calendar(...event('flight', 'DTSTART:20261219T220000', 'DTEND:20261221T060000'));
    const midnight = calendar(...event('late', 'DTSTART:20261219T230000', 'DTEND:20261220T000000'));

    expect(times(text, '2026-12-19', '2026-12-20', '2026-12-21')).toEqual([
      ['flight', '2026-12-19', '22:00', '23:59'],
      ['flight', '2026-12-20', undefined, undefined],
      ['flight', '2026-12-21', '00:00', '06:00'],
    ]);
    expect(times(midnight, '2026-12-19', '2026-12-20')).toHaveLength(1);
  });

  it('follows a series with skipped, moved and cancelled occurrences', () => {
    const text = calendar(
      'X-WR-CALNAME:Work',
      ...event(
        'standup',
        'DTSTART:20261214T090000',
        'DTEND:20261214T091500',
        'RRULE:FREQ=DAILY;COUNT=5',
        'EXDATE:20261215T090000',
      ),
      ...event(
        'standup',
        'RECURRENCE-ID:20261216T090000',
        'DTSTART:20261216T140000',
        'DTEND:20261216T141500',
      ),
      ...event(
        'standup',
        'RECURRENCE-ID:20261217T090000',
        'DTSTART:20261217T090000',
        'STATUS:CANCELLED',
      ),
    );
    const feed = parseFeed(text);
    const days = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'];

    expect(feed.name).toBe('Work');
    expect(feed.eventCount).toBe(1);
    expect(
      feed
        .on([...days, '2026-12-19'])
        .map((o) => `${o.day} ${o.start}`)
        .sort(),
    ).toEqual(['2026-12-14 09:00', '2026-12-16 14:00', '2026-12-18 09:00']);
  });

  it('uses the time zone described in the file', () => {
    const text = calendar(
      'BEGIN:VTIMEZONE',
      'TZID:Asia/Kolkata',
      'BEGIN:STANDARD',
      'DTSTART:19700101T000000',
      'TZOFFSETFROM:+0530',
      'TZOFFSETTO:+0530',
      'END:STANDARD',
      'END:VTIMEZONE',
      ...event('call', 'DTSTART;TZID=Asia/Kolkata:20261219T100000', 'DURATION:PT1H'),
    );

    expect(times(text, '2026-12-19')).toEqual([['call', '2026-12-19', '15:30', '16:30']]);
  });

  it('refuses something that is not a calendar', () => {
    expect(() => parseFeed('<html>Sign in</html>')).toThrow();
    expect(() => parseFeed('')).toThrow();
  });
});

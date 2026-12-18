import ICAL from 'ical.js';
import { addDays, toDayKey, type DayKey } from '@core/dates/day';
import { timeOf } from '@core/dates/time';

/** One event, or one day of an event that spans several, in the browser's time zone. */
export interface Occurrence {
  /** Unique within the calendar. */
  key: string;
  title: string;
  day: DayKey;
  /** Both absent for a whole day. */
  start?: string;
  end?: string;
}

export interface Feed {
  name?: string;
  eventCount: number;
  on(days: DayKey[]): Occurrence[];
}

/** Stops a rule that never matches, or a very old series, from running for ever. */
const MAX_STEPS = 20_000;

const pad = (value: number) => String(value).padStart(2, '0');
/** A date without a time means that date wherever you are, so it is not converted. */
const dateOf = (time: ICAL.Time): DayKey => `${time.year}-${pad(time.month)}-${pad(time.day)}`;

function split(key: string, title: string, from: ICAL.Time, to: ICAL.Time): Occurrence[] {
  if (from.isDate) {
    // The end date of a whole-day event is the day after it finishes.
    const first = dateOf(from);
    const after = to && dateOf(to) > first ? dateOf(to) : addDays(first, 1);
    const found: Occurrence[] = [];
    for (let day = first; day < after && found.length < 366; day = addDays(day, 1)) {
      found.push({ key: `${key}:${day}`, title, day });
    }
    return found;
  }

  const begins = from.toJSDate();
  const ends = new Date(Math.max(to.toJSDate().getTime(), begins.getTime()));
  const first = toDayKey(begins);
  const last = toDayKey(ends);
  const found: Occurrence[] = [];
  for (let day = first; day <= last && found.length < 366; day = addDays(day, 1)) {
    const start = day === first ? timeOf(begins) : '00:00';
    const end = day === last ? timeOf(ends) : '23:59';
    // Finishing exactly at midnight does not reach into that day.
    if (day !== first && end === '00:00') continue;
    const whole = day !== first && day !== last;
    found.push({ key: `${key}:${day}`, title, day, ...(!whole && { start, end }) });
  }
  return found;
}

const isCancelled = (component: ICAL.Component) =>
  component.getFirstPropertyValue('status') === 'CANCELLED';

/** Reads an iCalendar file. Throws if the text is not one. */
export function parseFeed(text: string): Feed {
  const root = new ICAL.Component(ICAL.parse(text) as [string, unknown[], unknown[]]);
  if (root.name !== 'vcalendar') throw new Error('Not a calendar');

  for (const zone of root.getAllSubcomponents('vtimezone')) ICAL.TimezoneService.register(zone);

  const events = root.getAllSubcomponents('vevent').map((component) => new ICAL.Event(component));
  const series = events.filter((event) => !event.isRecurrenceException());
  const changes = events.filter((event) => event.isRecurrenceException());
  const name = root.getFirstPropertyValue('x-wr-calname');

  return {
    name: typeof name === 'string' ? name : undefined,
    eventCount: series.length,
    on(days) {
      const wanted = new Set(days);
      // A day each side allows for time zones moving an event across midnight.
      const until = addDays([...days].sort().at(-1) ?? '0000-01-01', 1);
      const found: Occurrence[] = [];
      const changed = new Set(changes.map((e) => `${e.uid}:${e.recurrenceId.toString()}`));

      for (const event of series) {
        if (!event.startDate || isCancelled(event.component)) continue;
        const title = event.summary || 'Busy';
        if (!event.isRecurring()) {
          found.push(...split(event.uid, title, event.startDate, event.endDate));
          continue;
        }
        const iterator = event.iterator();
        const length = event.duration;
        for (let step = 0; step < MAX_STEPS; step += 1) {
          const next = iterator.next();
          if (!next || dateOf(next) > until) break;
          // Changed occurrences are added from their own entries below.
          if (changed.has(`${event.uid}:${next.toString()}`)) continue;
          const end = next.clone();
          end.addDuration(length);
          found.push(...split(`${event.uid}:${next.toString()}`, title, next, end));
        }
      }
      for (const change of changes) {
        if (isCancelled(change.component)) continue;
        const key = `${change.uid}:${change.recurrenceId.toString()}`;
        found.push(...split(key, change.summary || 'Busy', change.startDate, change.endDate));
      }
      return found.filter((occurrence) => wanted.has(occurrence.day));
    },
  };
}

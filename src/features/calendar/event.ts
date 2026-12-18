import type { AgendaItem } from '@core/agenda/agenda';
import type { Colour } from '@core/colours';
import type { DayKey } from '@core/dates/day';
import type { Entity } from '@core/data/Repository';
import { fallsOn, finalDay, type Repeat } from '@core/schedule/repeat';

export interface EventDetails {
  title: string;
  /** The day it happens, or the first day of a series. */
  date: DayKey;
  start: string;
  end: string;
  /** Absent for something that happens once. */
  repeat?: Repeat;
  /** Number of times after which a series stops. Absent means never. */
  endAfter?: number;
}

export interface CalendarEvent extends Entity, EventDetails {
  colour: Colour;
}

export function occursOn(event: CalendarEvent, day: DayKey): boolean {
  if (!event.repeat) return day === event.date;
  const schedules = [{ from: event.date, repeat: event.repeat }];
  if (!fallsOn(schedules, day)) return false;
  const last = finalDay(schedules, event.date, event.endAfter);
  return last === undefined || day <= last;
}

export const eventItems = (events: CalendarEvent[], days: DayKey[]): AgendaItem[] =>
  days.flatMap((day) =>
    events
      .filter((event) => occursOn(event, day))
      .map((event) => ({
        id: `event:${event.id}:${day}`,
        sourceId: event.id,
        day,
        kind: 'event' as const,
        title: event.title,
        colour: event.colour,
        start: event.start,
        end: event.end,
      })),
  );

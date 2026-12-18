import type { Colour } from '../colours';
import type { DayKey } from '../dates/day';

/** Something that happens on a day, as the calendar and timeline show it. */
export interface AgendaItem {
  /** Unique across features and days, for example "event:<id>:<day>". */
  id: string;
  day: DayKey;
  kind: 'event' | 'habit' | 'todo' | 'external';
  title: string;
  colour: Colour;
  /** HH:MM. Absent for something with a date but no time. */
  start?: string;
  end?: string;
  done?: boolean;
  /** Name of the outside calendar it came from. */
  from?: string;
  /** Present when it can be ticked from the calendar. */
  toggle?: () => void;
  /** The record it came from, so its own feature can open it. */
  sourceId: string;
}

export interface Agenda {
  status: 'loading' | 'ready' | 'failed';
  retry: () => void;
  items: AgendaItem[];
}

/**
 * A hook through which a feature offers its timed items, so that the calendar needs no knowledge of
 * the features it shows.
 */
export type AgendaSource = (days: DayKey[]) => Agenda;

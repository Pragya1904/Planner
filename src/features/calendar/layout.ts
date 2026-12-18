import type { AgendaItem } from '@core/agenda/agenda';
import { toMinutes } from '@core/dates/time';

export type TimedItem = AgendaItem & { start: string };

export interface Placed {
  item: TimedItem;
  /** Minutes after midnight. */
  from: number;
  to: number;
  column: number;
  columns: number;
}

export const isTimed = (item: AgendaItem): item is TimedItem => item.start !== undefined;

/**
 * Puts items that overlap in time side by side. Each takes the first free column, and everything in
 * a run of overlaps shares the same number of columns. Short items are treated as `minimum` minutes
 * long, so that they stay readable and do not cover one another.
 */
export function place(items: TimedItem[], minimum = 30): Placed[] {
  const placed: Placed[] = items
    .map((item) => {
      const from = toMinutes(item.start);
      const to = Math.max(item.end ? toMinutes(item.end) : 0, from + minimum);
      return { item, from, to, column: 0, columns: 1 };
    })
    .sort((a, b) => a.from - b.from || b.to - a.to);

  let group: Placed[] = [];
  let groupEnd = 0;
  let columnEnds: number[] = [];
  const close = () => group.forEach((entry) => (entry.columns = columnEnds.length));

  for (const entry of placed) {
    if (entry.from >= groupEnd) {
      close();
      group = [];
      columnEnds = [];
    }
    const free = columnEnds.findIndex((end) => end <= entry.from);
    entry.column = free === -1 ? columnEnds.length : free;
    columnEnds[entry.column] = entry.to;
    group.push(entry);
    groupEnd = Math.max(groupEnd, entry.to);
  }
  close();
  return placed;
}

/** The hours to show: a usual day, stretched to include anything earlier or later. */
export function hourRange(items: TimedItem[], usualFrom = 6, usualTo = 23): [number, number] {
  const placed = place(items);
  return [
    Math.min(usualFrom, ...placed.map((entry) => Math.floor(entry.from / 60))),
    Math.min(24, Math.max(usualTo, ...placed.map((entry) => Math.ceil(entry.to / 60)))),
  ];
}

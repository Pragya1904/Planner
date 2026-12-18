import type { Agenda } from '@core/agenda/agenda';
import { pickColour } from '@core/colours';
import { useCollection } from '@core/data/DataContext';
import type { DayKey } from '@core/dates/day';
import { eventItems, type CalendarEvent, type EventDetails } from './event';
import { useSubscriptionItems } from './subscriptions/useSubscriptions';

export function useEvents() {
  const events = useCollection<CalendarEvent>('events');

  return {
    status: events.status,
    retry: events.retry,
    events: events.items,
    /** Saves a new event, or replaces an existing one (the whole series, if it repeats). */
    save: (details: EventDetails, existing?: CalendarEvent) =>
      events.save({
        ...details,
        id: existing?.id ?? crypto.randomUUID(),
        schemaVersion: 1,
        colour: existing?.colour ?? pickColour(events.items.map((event) => event.colour)),
      }),
    remove: (event: CalendarEvent) => events.remove(event.id),
  };
}

export function useEventAgenda(days: DayKey[]): Agenda {
  const { status, retry, events } = useEvents();
  // Outside calendars never hold up the planner's own events.
  const external = useSubscriptionItems(days);
  return { status, retry, items: [...eventItems(events, days), ...external] };
}

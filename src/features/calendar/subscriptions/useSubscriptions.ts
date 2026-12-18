import { useContext, useEffect, useSyncExternalStore } from 'react';
import type { AgendaItem } from '@core/agenda/agenda';
import { FeedContext } from '@core/calendar/feed';
import { useCollection } from '@core/data/DataContext';
import type { DayKey } from '@core/dates/day';
import { useNow } from '@core/dates/useNow';
import { feedStore } from './feedStore';
import type { Subscription } from './subscription';

export function useSubscriptions() {
  const stored = useCollection<Subscription>('calendarSubscriptions');
  const fetchFeed = useContext(FeedContext);
  const feeds = useSyncExternalStore(feedStore.subscribe, feedStore.getSnapshot);
  const now = useNow(60_000);
  const calendars = [...stored.items].sort((a, b) => a.createdAt - b.createdAt);

  // Checked every minute; the store only fetches what has gone stale.
  const shown = calendars.filter((calendar) => !calendar.hidden);
  const wanted = shown.map((calendar) => `${calendar.id} ${calendar.url}`).join('\n');
  useEffect(() => {
    if (!fetchFeed) return;
    shown.forEach((calendar) => void feedStore.refresh(calendar, fetchFeed));
    // `wanted` stands for `shown`, which is a new list on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted, fetchFeed, now]);

  return {
    status: stored.status,
    retry: stored.retry,
    calendars,
    feeds,
    fetchFeed,
    save: stored.save,
    remove: (id: string) => {
      stored.remove(id);
      feedStore.forget(id);
    },
    refresh: (calendar: Subscription) => {
      if (fetchFeed) void feedStore.refresh(calendar, fetchFeed, true);
    },
  };
}

/** Events from the subscribed calendars that are switched on. */
export function useSubscriptionItems(days: DayKey[]): AgendaItem[] {
  const { calendars, feeds } = useSubscriptions();

  return calendars
    .filter((calendar) => !calendar.hidden)
    .flatMap((calendar) =>
      (feeds.get(calendar.id)?.feed?.on(days) ?? []).map((occurrence) => ({
        id: `external:${calendar.id}:${occurrence.key}`,
        sourceId: calendar.id,
        day: occurrence.day,
        kind: 'external' as const,
        title: occurrence.title,
        colour: calendar.colour,
        start: occurrence.start,
        end: occurrence.end,
        from: calendar.name,
      })),
    );
}

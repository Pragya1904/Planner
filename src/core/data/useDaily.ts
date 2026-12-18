import { useToday } from '../dates/useNow';
import { useCollection, useStore } from './DataContext';
import type { Entity } from './Repository';

/** For collections holding one record per day, where the id is the day. */
export function useDaily<T extends Entity>(name: string) {
  const { status, items, retry } = useCollection<T>(name);
  const store = useStore<T>(name);
  const today = useToday();

  return {
    status,
    retry,
    today,
    days: items,
    entry: items.find((item) => item.id === today),
    /** Merges into today's record, reading the latest copy so quick changes do not undo each other. */
    update: (patch: Partial<T>) => {
      const current = store.getSnapshot().items.find((item) => item.id === today);
      store.save({ ...current, ...patch, id: today, schemaVersion: 1 } as T);
    },
  };
}

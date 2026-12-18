import { useCallback, useEffect } from 'react';
import { useStore } from '../data/DataContext';
import type { DayKey } from '../dates/day';
import { applyChange, backfill, emptyActivity, type ActivityDay, type Change } from './activity';

export const ACTIVITY = 'activity';

/**
 * Keeps the activity record in step with a feature's own data. Today's change may add and take back
 * XP; past days are only filled in where nothing was recorded yet.
 */
export function useRecordActivity(
  today: DayKey,
  change: Change,
  history: [DayKey, Change][],
  ready: boolean,
): void {
  const store = useStore<ActivityDay>(ACTIVITY);
  const payload = JSON.stringify({ change, history });

  useEffect(() => {
    if (!ready) return;
    const { change, history } = JSON.parse(payload) as {
      change: Change;
      history: [DayKey, Change][];
    };
    // Each update reads the latest copy, so features writing together do not overwrite each other.
    void store.load().then(() => {
      if (store.getSnapshot().status !== 'ready') return;
      const update = (day: DayKey, apply: (current: ActivityDay) => ActivityDay) => {
        const current =
          store.getSnapshot().items.find((item) => item.id === day) ?? emptyActivity(day);
        const next = apply(current);
        if (next !== current) store.save(next);
      };
      history.forEach(([day, past]) => update(day, (current) => backfill(current, past)));
      update(today, (current) => applyChange(current, change));
    });
  }, [store, today, payload, ready]);
}

/**
 * Records a change to any day, past ones included, at the moment the user makes it. Use this where
 * an edit or deletion should move XP that was already recorded.
 */
export function useChangeActivity(): (day: DayKey, change: Change) => void {
  const store = useStore<ActivityDay>(ACTIVITY);

  return useCallback(
    (day, change) => {
      void store.load().then(() => {
        if (store.getSnapshot().status !== 'ready') return;
        const current =
          store.getSnapshot().items.find((item) => item.id === day) ?? emptyActivity(day);
        const next = applyChange(current, change);
        if (next !== current) store.save(next);
      });
    },
    [store],
  );
}

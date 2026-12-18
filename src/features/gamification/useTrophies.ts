import { useEffect, useState } from 'react';
import { ACTIVITY } from '@core/activity/useRecordActivity';
import type { ActivityDay } from '@core/activity/activity';
import { useCollection } from '@core/data/DataContext';
import { useToday } from '@core/dates/useNow';
import { newlyEarned, type Trophy, type Unlocked } from './trophies';

/** Stores trophies as they are earned and returns the ones just unlocked. */
export function useTrophies() {
  const activity = useCollection<ActivityDay>(ACTIVITY);
  const trophies = useCollection<Unlocked>('trophies');
  const today = useToday();
  const [announced, setAnnounced] = useState<Trophy[]>([]);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const ready = activity.status === 'ready' && trophies.status === 'ready';
  const pending = ready ? newlyEarned(activity.items, trophies.items) : [];
  const pendingIds = pending.map((trophy) => trophy.id).join();

  // Remember what to announce during rendering, before saving makes it no longer "pending".
  if (pending.some((trophy) => !announced.includes(trophy))) setAnnounced(pending);

  useEffect(() => {
    if (!pendingIds) return;
    pending.forEach((trophy) =>
      trophies.save({ id: trophy.id, schemaVersion: 1, unlockedOn: today }),
    );
    // Only the set of newly earned ids matters; the other values change on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingIds]);

  const fresh = announced.filter((trophy) => !dismissed.includes(trophy.id));

  return {
    ready,
    unlocked: trophies.items,
    fresh,
    dismiss: () => setDismissed([...dismissed, ...fresh.map((trophy) => trophy.id)]),
  };
}

import { XP } from '../activity/activity';
import { useRecordActivity } from '../activity/useRecordActivity';
import type { Entity } from '../data/Repository';
import { useDaily } from '../data/useDaily';

/** One check-in per day; mood runs from 1 (rough) to 5 (great), energy from 0 to 100. */
export interface MoodDay extends Entity {
  mood?: number;
  energy?: number;
}

/** Today's check-in, shared by every place that can change it. */
export function useMood() {
  const daily = useDaily<MoodDay>('moodDays');
  useRecordActivity(
    daily.today,
    daily.entry?.mood ? { set: { mood: XP.mood } } : { clear: ['mood'] },
    [],
    daily.status === 'ready',
  );
  return daily;
}

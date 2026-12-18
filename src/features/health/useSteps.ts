import { XP } from '@core/activity/activity';
import { useRecordActivity } from '@core/activity/useRecordActivity';
import { useCollection, useStore } from '@core/data/DataContext';
import { useDaily } from '@core/data/useDaily';
import { DEFAULT_STEP_TARGET, MAX_STEPS, type HealthSettings, type StepDay } from './health';

/** Step counts and the daily target, shared by the dashboard card and the health page. */
export function useSteps() {
  const daily = useDaily<StepDay>('stepDays');
  const store = useStore<StepDay>('stepDays');
  const settings = useCollection<HealthSettings>('healthSettings');
  const ready = daily.status === 'ready' && settings.status === 'ready';
  const current = settings.items[0];
  const target = current?.stepTarget ?? DEFAULT_STEP_TARGET;
  const earned = { set: { steps: XP.steps } };

  useRecordActivity(
    daily.today,
    (daily.entry?.steps ?? 0) >= target ? earned : { clear: ['steps'] },
    daily.days
      .filter((day) => day.id < daily.today && day.steps >= target)
      .map((day) => [day.id, earned]),
    ready,
  );

  return {
    ready,
    failed: daily.status === 'failed' || settings.status === 'failed',
    retry: () => {
      daily.retry();
      settings.retry();
    },
    today: daily.today,
    days: daily.days,
    target,
    setSteps: (day: string, steps: number) => store.save({ id: day, schemaVersion: 1, steps }),
    setTarget: (value: number) =>
      settings.save({
        ...current,
        id: 'health',
        schemaVersion: 1,
        stepTarget: Math.min(MAX_STEPS, Math.max(1, Math.round(value) || 1)),
      }),
  };
}

import { useChangeActivity } from '@core/activity/useRecordActivity';
import { useCollection, useStore } from '@core/data/DataContext';
import type { DayKey } from '@core/dates/day';
import {
  clampMealLimit,
  MAX_SCORED_MEALS,
  mealXp,
  scoredMeals,
  type HealthSettings,
  type Meal,
} from './health';

/** Meal XP and the number of meals a day that earn it. */
export function useMealXp() {
  const store = useStore<Meal>('meals');
  const settings = useCollection<HealthSettings>('healthSettings');
  const change = useChangeActivity();
  const current = settings.items[0];
  const limit = current?.mealLimit ?? MAX_SCORED_MEALS;

  /** Call after meals on a day change; reads the latest copy of the log. */
  const record = (day: DayKey, using = limit) => {
    const total = scoredMeals(store.getSnapshot().items, day, using).reduce(
      (sum, meal) => sum + mealXp(meal),
      0,
    );
    change(day, total === 0 ? { clear: ['meals'] } : { set: { meals: total } });
  };

  return {
    status: settings.status,
    retry: settings.retry,
    limit,
    record,
    /** Applies to today and to meals changed from now on; earlier days keep their XP. */
    setLimit: (value: number, today: DayKey) => {
      const mealLimit = clampMealLimit(value);
      settings.save({ ...current, id: 'health', schemaVersion: 1, mealLimit });
      record(today, mealLimit);
    },
  };
}

import type { Agenda } from '@core/agenda/agenda';
import type { DayKey } from '@core/dates/day';
import { habitItems } from '../services/agenda';
import { useHabits } from './useHabits';

export function useHabitAgenda(days: DayKey[]): Agenda {
  const { status, retry, habits, days: logs } = useHabits();
  return { status, retry, items: habitItems(habits, logs, days) };
}

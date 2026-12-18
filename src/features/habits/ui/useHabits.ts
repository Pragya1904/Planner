import { useCollection } from '@core/data/DataContext';
import { useToday } from '@core/dates/useNow';
import type { Habit, HabitDay, HabitDetails } from '../domain/habit';
import {
  createHabit,
  editHabit,
  emptyDay,
  logAmount,
  withoutHistory,
} from '../services/habitService';

export function useHabits() {
  const habits = useCollection<Habit>('habits');
  const days = useCollection<HabitDay>('habitDays');
  const today = useToday();
  const todayLog = days.items.find((day) => day.id === today) ?? emptyDay(today);
  const states = [habits.status, days.status];

  return {
    status: states.includes('failed')
      ? ('failed' as const)
      : states.includes('loading')
        ? ('loading' as const)
        : ('ready' as const),
    retry: () => {
      habits.retry();
      days.retry();
    },
    today,
    habits: habits.items,
    days: days.items,
    todayLog,
    add: (details: HabitDetails) =>
      habits.save(createHabit(details, habits.items, today, crypto.randomUUID())),
    edit: (habit: Habit, details: HabitDetails) => habits.save(editHabit(habit, details, today)),
    log: (habit: Habit, amount: number) => days.save(logAmount(todayLog, habit, amount)),
    remove: (habit: Habit, keepHistory: boolean) => {
      if (keepHistory) {
        habits.save({ ...habit, removedOn: today });
        return;
      }
      habits.remove(habit.id);
      withoutHistory(days.items, habit.id).forEach(days.save);
    },
  };
}

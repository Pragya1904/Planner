import type { Agenda } from '@core/agenda/agenda';
import type { DayKey } from '@core/dates/day';
import { todoItems } from './todo';
import { useTodos } from './useTodos';

export function useTodoAgenda(days: DayKey[]): Agenda {
  const { status, retry, all, toggle } = useTodos();
  return { status, retry, items: todoItems(all, days, toggle) };
}

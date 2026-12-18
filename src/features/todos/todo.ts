import type { DayKey } from '@core/dates/day';
import type { Entity } from '@core/data/Repository';

export interface Todo extends Entity {
  title: string;
  createdAt: number;
  doneOn?: DayKey;
}

/** Unfinished to-dos carry over; finished ones drop off the next day. */
export const visibleTodos = (todos: Todo[], today: DayKey): Todo[] =>
  todos
    .filter((todo) => !todo.doneOn || todo.doneOn === today)
    .sort((a, b) => a.createdAt - b.createdAt);

export const createTodo = (title: string, id: string, createdAt: number): Todo => ({
  id,
  schemaVersion: 1,
  title,
  createdAt,
});

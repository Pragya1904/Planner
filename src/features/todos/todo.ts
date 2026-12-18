import type { AgendaItem } from '@core/agenda/agenda';
import type { DayKey } from '@core/dates/day';
import { toMinutes, toTime } from '@core/dates/time';
import type { Entity } from '@core/data/Repository';

/** When a to-do is planned for; the time is optional. */
export interface Due {
  date: DayKey;
  time?: string;
}

export interface Todo extends Entity {
  title: string;
  createdAt: number;
  doneOn?: DayKey;
  due?: Due;
}

/** Unfinished to-dos carry over; finished ones drop off the next day. */
export const visibleTodos = (todos: Todo[], today: DayKey): Todo[] =>
  todos
    .filter((todo) => !todo.doneOn || todo.doneOn === today)
    .sort((a, b) => a.createdAt - b.createdAt);

export const createTodo = (title: string, id: string, createdAt: number, due?: Due): Todo => ({
  id,
  schemaVersion: 1,
  title,
  createdAt,
  ...(due && { due }),
});

/** Dated to-dos on the given days, finished or not. */
export const todoItems = (
  todos: Todo[],
  days: DayKey[],
  toggle: (todo: Todo) => void,
): AgendaItem[] =>
  todos.flatMap((todo) => {
    const { due } = todo;
    if (!due || !days.includes(due.date)) return [];
    return [
      {
        id: `todo:${todo.id}`,
        sourceId: todo.id,
        day: due.date,
        kind: 'todo' as const,
        title: todo.title,
        colour: 'blush' as const,
        start: due.time,
        end: due.time && toTime(toMinutes(due.time) + 30),
        done: Boolean(todo.doneOn),
        toggle: () => toggle(todo),
      },
    ];
  });

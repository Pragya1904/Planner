import { XP } from '@core/activity/activity';
import { useRecordActivity } from '@core/activity/useRecordActivity';
import { useCollection } from '@core/data/DataContext';
import { useToday } from '@core/dates/useNow';
import { createTodo, visibleTodos, type Due, type Todo } from './todo';

export function useTodos() {
  const todos = useCollection<Todo>('todos');
  const today = useToday();

  const earned = (todo: Todo) => [`todo:${todo.id}`, XP.todo] as const;
  const past = todos.items.filter((todo) => todo.doneOn && todo.doneOn < today);
  useRecordActivity(
    today,
    {
      set: Object.fromEntries(todos.items.filter((todo) => todo.doneOn === today).map(earned)),
      clear: todos.items.filter((todo) => !todo.doneOn).map((todo) => `todo:${todo.id}`),
    },
    [...new Set(past.map((todo) => todo.doneOn!))].map((day) => [
      day,
      { set: Object.fromEntries(past.filter((todo) => todo.doneOn === day).map(earned)) },
    ]),
    todos.status === 'ready',
  );

  return {
    status: todos.status,
    retry: todos.retry,
    all: todos.items,
    visible: visibleTodos(todos.items, today),
    add: (title: string, due?: Due) =>
      todos.save(createTodo(title, crypto.randomUUID(), Date.now(), due)),
    toggle: (todo: Todo) => todos.save({ ...todo, doneOn: todo.doneOn ? undefined : today }),
    remove: (todo: Todo) => todos.remove(todo.id),
  };
}

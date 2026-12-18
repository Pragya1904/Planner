import { useCollection } from '@core/data/DataContext';
import { useToday } from '@core/dates/useNow';
import { createTodo, visibleTodos, type Todo } from './todo';

export function useTodos() {
  const todos = useCollection<Todo>('todos');
  const today = useToday();

  return {
    status: todos.status,
    retry: todos.retry,
    visible: visibleTodos(todos.items, today),
    add: (title: string) => todos.save(createTodo(title, crypto.randomUUID(), Date.now())),
    toggle: (todo: Todo) => todos.save({ ...todo, doneOn: todo.doneOn ? undefined : today }),
    remove: (todo: Todo) => todos.remove(todo.id),
  };
}

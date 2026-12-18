import { TodoForm } from './TodoForm';
import { useTodos } from './useTodos';

export default function QuickAddTodo({ onDone }: { onDone: () => void }) {
  const { status, add } = useTodos();
  if (status !== 'ready') return <p>Loading…</p>;

  return (
    <TodoForm
      focused
      onAdd={(title, due) => {
        add(title, due);
        onDone();
      }}
    />
  );
}

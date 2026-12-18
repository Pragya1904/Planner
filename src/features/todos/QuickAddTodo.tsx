import { TodoForm } from './TodoForm';
import { useTodos } from './useTodos';

export default function QuickAddTodo({ onDone }: { onDone: () => void }) {
  const { status, add } = useTodos();
  if (status !== 'ready') return <p>Loading…</p>;

  return (
    <TodoForm
      onAdd={(title) => {
        add(title);
        onDone();
      }}
    />
  );
}

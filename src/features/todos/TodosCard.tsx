import type { Due } from './todo';
import { TodoForm } from './TodoForm';
import { useTodos } from './useTodos';

const dueLabel = ({ date, time }: Due) => {
  const day = new Intl.DateTimeFormat('en-AU', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
  return time ? `${day}, ${time}` : day;
};

export default function TodosCard() {
  const { status, retry, visible, add, toggle, remove } = useTodos();

  if (status === 'failed') {
    return (
      <p>
        To-dos could not be loaded. <button onClick={retry}>Try again</button>
      </p>
    );
  }
  if (status === 'loading') return <p>Loading to-dos…</p>;

  return (
    <>
      <h2>To-dos</h2>
      {visible.length === 0 && <p>Nothing on your list.</p>}
      <ul className="plain-list">
        {visible.map((todo) => (
          <li key={todo.id}>
            <label className={todo.doneOn ? 'todo todo--done' : 'todo'}>
              <input type="checkbox" checked={Boolean(todo.doneOn)} onChange={() => toggle(todo)} />
              <span>
                {todo.title}
                {todo.due && <small className="todo__due"> {dueLabel(todo.due)}</small>}
              </span>
            </label>
            <button onClick={() => remove(todo)} aria-label={`Delete ${todo.title}`}>
              ✕
            </button>
          </li>
        ))}
      </ul>
      <TodoForm onAdd={add} />
    </>
  );
}

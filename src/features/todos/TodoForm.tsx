import { useState, type FormEvent } from 'react';

export function TodoForm({ onAdd }: { onAdd: (title: string) => void }) {
  const [title, setTitle] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim());
    setTitle('');
  };

  return (
    <form className="row" onSubmit={submit}>
      <input
        value={title}
        maxLength={140}
        aria-label="New to-do"
        placeholder="New to-do"
        onChange={(e) => setTitle(e.target.value)}
      />
      <button type="submit">Add to-do</button>
    </form>
  );
}

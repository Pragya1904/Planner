import { useState, type FormEvent } from 'react';

interface Props {
  onAdd: (title: string) => void;
  /** Set when the form is what the user just opened. */
  focused?: boolean;
}

export function TodoForm({ onAdd, focused }: Props) {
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
        autoFocus={focused}
        aria-label="New to-do"
        placeholder="New to-do"
        onChange={(e) => setTitle(e.target.value)}
      />
      <button type="submit">Add to-do</button>
    </form>
  );
}

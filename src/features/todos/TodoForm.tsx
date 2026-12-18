import { useState, type FormEvent } from 'react';
import { useToday } from '@core/dates/useNow';
import type { Due } from './todo';

interface Props {
  onAdd: (title: string, due?: Due) => void;
  /** Set when the form is what the user just opened. */
  focused?: boolean;
}

export function TodoForm({ onAdd, focused }: Props) {
  const [title, setTitle] = useState('');
  const [dated, setDated] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const today = useToday();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    // A time on its own means today.
    const day = date || (time && today);
    onAdd(title.trim(), dated && day ? { date: day, time: time || undefined } : undefined);
    setTitle('');
    setDate('');
    setTime('');
    setDated(false);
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
      <button type="button" aria-expanded={dated} onClick={() => setDated(!dated)}>
        <span aria-hidden="true">📅</span>
        <span className="visually-hidden">Set a date and time</span>
      </button>
      <button type="submit">Add to-do</button>
      {dated && (
        <>
          <label>
            Date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label>
            Time
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </label>
        </>
      )}
    </form>
  );
}

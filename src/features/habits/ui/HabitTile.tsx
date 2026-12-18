import { useState } from 'react';
import type { Entry, Habit } from '../domain/habit';
import type { Streak } from '../domain/streak';

interface Props {
  habit: Habit;
  entry: Entry | undefined;
  note: string;
  streak: Streak;
  onLog: (amount: number) => void;
  onEdit: () => void;
}

export function HabitTile({ habit, entry, note, streak, onLog, onEdit }: Props) {
  const amount = entry?.amount ?? 0;
  const done = entry?.done ?? false;
  const [celebrate, setCelebrate] = useState(false);

  const log = (next: number) => {
    setCelebrate(!done && next >= habit.target);
    onLog(next);
  };

  return (
    <li
      className={[
        'tile',
        `colour-${habit.colour}`,
        done && 'tile--done',
        celebrate && 'tile--burst',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="tile__top">
        <span className="tile__emoji" aria-hidden="true">
          {habit.emoji}
        </span>
        <button type="button" className="tile__edit" onClick={onEdit}>
          <span aria-hidden="true">⋯</span>
          <span className="visually-hidden">Edit {habit.title}</span>
        </button>
      </div>
      <strong className="tile__title">{habit.title}</strong>
      <span className="tile__note">{note}</span>
      <span className="tile__note">
        🔥 {streak.length} {streak.unit} streak
      </span>
      {habit.kind === 'tick' ? (
        <label className="tile__tick">
          <input type="checkbox" checked={done} onChange={() => log(done ? 0 : 1)} />
          <span>{done ? 'Done' : 'Mark done'}</span>
          <span className="visually-hidden">: {habit.title}</span>
        </label>
      ) : (
        <div className="tile__amount">
          <input
            type="number"
            min={0}
            value={amount}
            aria-label={`${habit.title} amount`}
            onChange={(e) => log(Number(e.target.value) || 0)}
          />
          <span>
            / {habit.target} {habit.unit}
          </span>
          <button
            type="button"
            aria-label={`Add one to ${habit.title}`}
            onClick={() => log(amount + 1)}
          >
            +
          </button>
        </div>
      )}
    </li>
  );
}

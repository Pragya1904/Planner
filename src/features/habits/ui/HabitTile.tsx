import { useState, type CSSProperties } from 'react';
import { XP } from '@core/activity/activity';
import { Plant } from '@shared/Plant';
import type { Entry, Habit } from '../domain/habit';
import type { Streak } from '../domain/streak';
import { useTimer } from './useTimer';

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
  const measured = habit.kind !== 'tick';
  const level = measured ? Math.min(1, amount / habit.target) : 0;
  const [celebrate, setCelebrate] = useState(false);

  const log = (next: number) => {
    setCelebrate(!done && next >= habit.target);
    onLog(next);
  };

  const timer = useTimer(habit.id, amount, log);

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
      style={{ '--level': level } as CSSProperties}
    >
      {measured && <span className="tile__liquid" aria-hidden="true" />}
      <div className="tile__top">
        <span className="tile__ring">
          <input
            type="checkbox"
            className="tile__check"
            checked={done}
            aria-label={`${habit.title} done`}
            onChange={() => {
              timer.stop();
              log(done ? 0 : habit.target);
            }}
          />
          <span className="tile__emoji" aria-hidden="true">
            {habit.emoji}
          </span>
        </span>
        <span
          className="tile__streak"
          title={`${streak.length} ${streak.unit} streak`}
          aria-label={`${streak.length} ${streak.unit} streak`}
        >
          🔥 {streak.length}
          {streak.unit === 'week' && 'w'}
        </span>
        {habit.kind === 'count' && (
          <button
            type="button"
            className="tile__add"
            aria-label={`Add one to ${habit.title}`}
            onClick={() => log(amount + 1)}
          >
            +
          </button>
        )}
        {habit.kind === 'minutes' && (
          <button
            type="button"
            className="tile__add"
            aria-label={`${timer.running ? 'Pause' : 'Start'} timer for ${habit.title}`}
            onClick={timer.running ? timer.stop : timer.start}
          >
            {timer.running ? '⏸' : '▶'}
          </button>
        )}
      </div>
      <button type="button" className="tile__edit" onClick={onEdit}>
        <span aria-hidden="true">⋯</span>
        <span className="visually-hidden">Edit {habit.title}</span>
      </button>
      <div className="tile__text">
        <strong>{habit.title}</strong>
        {measured ? (
          <span className="tile__note">
            <input
              type="number"
              min={0}
              value={amount}
              aria-label={`${habit.title} amount`}
              onChange={(e) => {
                timer.stop();
                log(Number(e.target.value) || 0);
              }}
            />
            / {habit.target} {habit.unit}
          </span>
        ) : (
          <span className="tile__note">{done ? 'Done' : 'Not yet'}</span>
        )}
        {timer.running && <span className="tile__note">⏱ {timer.label}</span>}
        {note && <span className="tile__note">{note}</span>}
      </div>
      {celebrate && done && (
        <span className="tile__xp" aria-hidden="true">
          +{XP.habit} XP
        </span>
      )}
      <Plant seed={habit.id} colour={habit.colour} bloomed={done} className="tile__plant" />
    </li>
  );
}

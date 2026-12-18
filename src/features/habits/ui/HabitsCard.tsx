import { useEffect, useState } from 'react';
import { publishProgress } from '@core/progress/progressStore';
import { Dialog } from '@shared/Dialog';
import type { Habit } from '../domain/habit';
import { isFinished } from '../domain/repeat';
import { streakOf } from '../domain/streak';
import { doneDays } from '../services/habitService';
import { describeHabit, isDue } from '../services/summary';
import { HabitForm } from './HabitForm';
import { HabitTile } from './HabitTile';
import { RemoveHabit } from './RemoveHabit';
import { useHabits } from './useHabits';

export default function HabitsCard() {
  const { status, retry, today, habits, days, todayLog, add, edit, log, remove } = useHabits();
  const [editing, setEditing] = useState<Habit | 'new' | null>(null);

  const active = habits
    .filter((habit) => !habit.removedOn)
    .sort(
      (a, b) => (a.time ?? '99').localeCompare(b.time ?? '99') || a.title.localeCompare(b.title),
    );
  const finished = active.filter((habit) => isFinished(habit, today));
  const running = active.filter((habit) => !finished.includes(habit));
  const due = running.filter((habit) => isDue(habit, days, today));
  const later = running.filter((habit) => !due.includes(habit));
  const doneCount = due.filter((habit) => todayLog.entries[habit.id]?.done).length;

  const progress = JSON.stringify(
    due.map((habit) => ({
      id: habit.id,
      label: habit.title,
      colour: habit.colour,
      done: todayLog.entries[habit.id]?.done ?? false,
    })),
  );
  useEffect(() => publishProgress(JSON.parse(progress)), [progress]);

  if (status === 'failed') {
    return (
      <p>
        Habits could not be loaded. <button onClick={retry}>Try again</button>
      </p>
    );
  }
  if (status === 'loading') return <p>Loading habits…</p>;

  const close = () => setEditing(null);
  const others = (title: string, list: Habit[]) =>
    list.length > 0 && (
      <details>
        <summary>
          {title} ({list.length})
        </summary>
        <ul className="plain-list">
          {list.map((habit) => (
            <li key={habit.id}>
              <span>
                {habit.emoji} {habit.title}
              </span>
              <button onClick={() => setEditing(habit)}>Edit {habit.title}</button>
            </li>
          ))}
        </ul>
      </details>
    );

  return (
    <>
      <div className="card-heading">
        <div>
          <h2>Habits</h2>
          <p className="muted">
            {doneCount} of {due.length} done
          </p>
        </div>
        <button className="primary" onClick={() => setEditing('new')}>
          Add habit
        </button>
      </div>
      {active.length === 0 && <p>Plant your first habit and it will grow a flower above.</p>}
      <ul className="tiles">
        {due.map((habit) => (
          <HabitTile
            key={habit.id}
            habit={habit}
            entry={todayLog.entries[habit.id]}
            note={describeHabit(habit, days, today)}
            streak={streakOf(habit, doneDays(days, habit.id), today)}
            onLog={(amount) => log(habit, amount)}
            onEdit={() => setEditing(habit)}
          />
        ))}
      </ul>
      {others('Not scheduled today', later)}
      {others('Completed', finished)}
      {editing && (
        <Dialog title={editing === 'new' ? 'New habit' : 'Edit habit'} onClose={close}>
          <HabitForm
            habit={editing === 'new' ? undefined : editing}
            submitLabel={editing === 'new' ? 'Add habit' : 'Save'}
            onSubmit={(details) => {
              if (editing === 'new') add(details);
              else edit(editing, details);
              close();
            }}
          />
          {editing !== 'new' && (
            <RemoveHabit
              onRemove={(keepHistory) => {
                remove(editing, keepHistory);
                close();
              }}
            />
          )}
        </Dialog>
      )}
    </>
  );
}

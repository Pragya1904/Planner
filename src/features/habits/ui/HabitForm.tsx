import { useState, type FormEvent } from 'react';
import { NumberInput } from '@shared/NumberInput';
import { RepeatFields } from '@shared/RepeatFields';
import { useRepeatDraft } from '@shared/useRepeatDraft';
import { currentRepeat, type Habit, type HabitDetails } from '../domain/habit';

const EMOJI = ['🌱', '💧', '🏋️', '😴', '🧘', '📖', '🧴', '📞', '🚶', '✍️'];

interface Props {
  habit?: Habit;
  submitLabel: string;
  onSubmit: (details: HabitDetails) => void;
}

export function HabitForm({ habit, submitLabel, onSubmit }: Props) {
  const draft = useRepeatDraft(habit ? currentRepeat(habit) : { type: 'daily' });
  const [title, setTitle] = useState(habit?.title ?? '');
  const [emoji, setEmoji] = useState(habit?.emoji ?? '🌱');
  const [kind, setKind] = useState(habit?.kind ?? 'tick');
  const [target, setTarget] = useState(habit && habit.kind !== 'tick' ? habit.target : 10);
  const [unit, setUnit] = useState(habit?.unit ?? '');
  const [time, setTime] = useState(habit?.time ?? '');
  const [ends, setEnds] = useState(habit?.endAfter !== undefined);
  const [endAfter, setEndAfter] = useState(habit?.endAfter ?? 30);
  const [error, setError] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return setError('Give the habit a title.');
    if (draft.missingDays) return setError('Choose at least one day.');
    onSubmit({
      title: title.trim(),
      emoji: emoji.trim() || '🌱',
      kind,
      target: kind === 'tick' ? 1 : target,
      unit: kind === 'count' ? unit.trim() : kind === 'minutes' ? 'min' : '',
      repeat: draft.repeat,
      time: time || undefined,
      endAfter: ends ? endAfter : undefined,
    });
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <label>
        Title
        <input value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} autoFocus />
      </label>
      <label>
        Emoji
        <input value={emoji} maxLength={8} onChange={(e) => setEmoji(e.target.value)} />
      </label>
      <div className="chips" role="group" aria-label="Emoji suggestions">
        {EMOJI.map((option) => (
          <button type="button" key={option} onClick={() => setEmoji(option)}>
            {option}
          </button>
        ))}
      </div>

      <label>
        Type
        <select value={kind} onChange={(e) => setKind(e.target.value as Habit['kind'])}>
          <option value="tick">Tick when done</option>
          <option value="count">Count</option>
          <option value="minutes">Minutes</option>
        </select>
      </label>
      {kind !== 'tick' && (
        <label>
          {kind === 'minutes' ? 'Minutes to reach' : 'Number to reach'}
          <NumberInput value={target} max={10000} onChange={setTarget} />
        </label>
      )}
      {kind === 'count' && (
        <label>
          Unit, such as pages
          <input value={unit} maxLength={20} onChange={(e) => setUnit(e.target.value)} />
        </label>
      )}

      <RepeatFields draft={draft} />

      <label>
        Time of day (optional)
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      </label>

      <label>
        Ends
        <select
          value={ends ? 'after' : 'never'}
          onChange={(e) => setEnds(e.target.value === 'after')}
        >
          <option value="never">Never</option>
          <option value="after">After a number of repeats</option>
        </select>
      </label>
      {ends && (
        <label>
          {draft.type === 'weekly' ? 'Number of weeks' : 'Number of repeats'}
          <NumberInput value={endAfter} max={5000} onChange={setEndAfter} />
        </label>
      )}

      {error && <p role="alert">{error}</p>}
      <button type="submit" className="primary">
        {submitLabel}
      </button>
    </form>
  );
}

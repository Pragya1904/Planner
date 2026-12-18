import { useState, type FormEvent } from 'react';
import { currentRepeat, type Habit, type HabitDetails, type Repeat } from '../domain/habit';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const EMOJI = ['🌱', '💧', '🏋️', '😴', '🧘', '📖', '🧴', '📞', '🚶', '✍️'];

interface Props {
  habit?: Habit;
  submitLabel: string;
  onSubmit: (details: HabitDetails) => void;
}

export function HabitForm({ habit, submitLabel, onSubmit }: Props) {
  const initial: Repeat = habit ? currentRepeat(habit) : { type: 'daily' };
  const [title, setTitle] = useState(habit?.title ?? '');
  const [emoji, setEmoji] = useState(habit?.emoji ?? '🌱');
  const [kind, setKind] = useState(habit?.kind ?? 'tick');
  const [target, setTarget] = useState(habit && habit.kind !== 'tick' ? habit.target : 10);
  const [unit, setUnit] = useState(habit?.unit ?? '');
  const [type, setType] = useState(initial.type);
  const [days, setDays] = useState(initial.type === 'weekdays' ? initial.days : [0, 1, 2, 3, 4]);
  const [every, setEvery] = useState(initial.type === 'interval' ? initial.every : 2);
  const [period, setPeriod] = useState(initial.type === 'interval' ? initial.unit : 'day');
  const [times, setTimes] = useState(initial.type === 'weekly' ? initial.times : 3);
  const [time, setTime] = useState(habit?.time ?? '');
  const [ends, setEnds] = useState(habit?.endAfter !== undefined);
  const [endAfter, setEndAfter] = useState(habit?.endAfter ?? 30);
  const [error, setError] = useState('');

  const repeat = (): Repeat => {
    if (type === 'weekdays') return { type, days: [...days].sort((a, b) => a - b) };
    if (type === 'interval') return { type, every, unit: period };
    if (type === 'weekly') return { type, times };
    return { type };
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return setError('Give the habit a title.');
    if (type === 'weekdays' && days.length === 0) return setError('Choose at least one day.');
    onSubmit({
      title: title.trim(),
      emoji: emoji.trim() || '🌱',
      kind,
      target: kind === 'tick' ? 1 : target,
      unit: kind === 'count' ? unit.trim() : kind === 'minutes' ? 'min' : '',
      repeat: repeat(),
      time: time || undefined,
      endAfter: ends ? endAfter : undefined,
    });
  };

  const toggleDay = (day: number) =>
    setDays(days.includes(day) ? days.filter((other) => other !== day) : [...days, day]);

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

      <label>
        Repeat
        <select value={type} onChange={(e) => setType(e.target.value as Repeat['type'])}>
          <option value="daily">Every day</option>
          <option value="weekdays">On chosen weekdays</option>
          <option value="interval">Every few days, weeks or months</option>
          <option value="weekly">A number of times a week</option>
        </select>
      </label>
      {type === 'weekdays' && (
        <fieldset className="chips">
          <legend>Days</legend>
          {WEEKDAYS.map((name, index) => (
            <label key={name}>
              <input
                type="checkbox"
                checked={days.includes(index)}
                onChange={() => toggleDay(index)}
              />
              {name}
            </label>
          ))}
        </fieldset>
      )}
      {type === 'interval' && (
        <div className="row">
          <label>
            Every
            <NumberInput value={every} max={365} onChange={setEvery} />
          </label>
          <label>
            Period
            <select value={period} onChange={(e) => setPeriod(e.target.value as typeof period)}>
              <option value="day">days</option>
              <option value="week">weeks</option>
              <option value="month">months</option>
            </select>
          </label>
        </div>
      )}
      {type === 'weekly' && (
        <label>
          Times a week
          <NumberInput value={times} max={7} onChange={setTimes} />
        </label>
      )}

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
          {type === 'weekly' ? 'Number of weeks' : 'Number of repeats'}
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

/** A whole number from 1 to max. */
function NumberInput(props: { value: number; max: number; onChange: (value: number) => void }) {
  return (
    <input
      type="number"
      min={1}
      max={props.max}
      value={props.value}
      onChange={(e) =>
        props.onChange(Math.min(props.max, Math.max(1, Math.round(Number(e.target.value)) || 1)))
      }
    />
  );
}

import { useState, type FormEvent } from 'react';
import type { DayKey } from '@core/dates/day';
import { toMinutes, toTime } from '@core/dates/time';
import { NumberInput } from '@shared/NumberInput';
import { RepeatFields } from '@shared/RepeatFields';
import { useRepeatDraft } from '@shared/useRepeatDraft';
import type { CalendarEvent, EventDetails } from './event';

interface Props {
  event?: CalendarEvent;
  /** Where a new event starts, for example the slot that was clicked. */
  date: DayKey;
  start: string;
  submitLabel: string;
  onSubmit: (details: EventDetails) => void;
}

export function EventForm({ event, date, start, submitLabel, onSubmit }: Props) {
  const [title, setTitle] = useState(event?.title ?? '');
  const [day, setDay] = useState(event?.date ?? date);
  const [from, setFrom] = useState(event?.start ?? start);
  const [to, setTo] = useState(event?.end ?? toTime(toMinutes(start) + 60));
  const draft = useRepeatDraft(event?.repeat ?? { type: 'none' });
  const [ends, setEnds] = useState(event?.endAfter !== undefined);
  const [endAfter, setEndAfter] = useState(event?.endAfter ?? 10);
  const [error, setError] = useState('');

  const submit = (submitted: FormEvent) => {
    submitted.preventDefault();
    if (!title.trim()) return setError('Give the event a title.');
    if (!day || !from || !to) return setError('Choose a date, a start and an end.');
    if (to <= from) return setError('The event has to end after it starts, on the same day.');
    if (draft.missingDays) return setError('Choose at least one day.');
    onSubmit({
      title: title.trim(),
      date: day,
      start: from,
      end: to,
      repeat: draft.repeat,
      endAfter: draft.type !== 'none' && ends ? endAfter : undefined,
    });
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <label>
        Title
        <input value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} autoFocus />
      </label>
      <label>
        Date
        <input type="date" value={day} onChange={(e) => setDay(e.target.value)} />
      </label>
      <div className="row">
        <label>
          Starts
          <input type="time" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label>
          Ends at
          <input type="time" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
      </div>
      <RepeatFields draft={draft} options={['none', 'daily', 'weekdays', 'interval']} />
      {draft.type !== 'none' && (
        <label>
          Series ends
          <select
            value={ends ? 'after' : 'never'}
            onChange={(e) => setEnds(e.target.value === 'after')}
          >
            <option value="never">Never</option>
            <option value="after">After a number of times</option>
          </select>
        </label>
      )}
      {draft.type !== 'none' && ends && (
        <label>
          Number of times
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

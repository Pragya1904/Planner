import { useState, type FormEvent } from 'react';
import { FeedFailure, type FetchFeed } from '@core/calendar/feed';
import { COLOURS, pickColour, type Colour } from '@core/colours';
import { parseFeed } from './ics';
import { PROBLEMS, tidyUrl, type Subscription } from './subscription';

interface Props {
  fetchFeed: FetchFeed;
  calendars: Subscription[];
  onAdd: (calendar: Subscription) => void;
}

/** Paste a link, see what is behind it, then add it. */
export function AddCalendar({ fetchFeed, calendars, onAdd }: Props) {
  const [url, setUrl] = useState('');
  const [found, setFound] = useState<{ url: string; events: number } | null>(null);
  const [name, setName] = useState('');
  const [colour, setColour] = useState<Colour>('sky');
  const [problem, setProblem] = useState('');
  const [checking, setChecking] = useState(false);

  const check = async (event: FormEvent) => {
    event.preventDefault();
    const link = tidyUrl(url);
    setFound(null);
    if (!link.startsWith('https://')) return setProblem(PROBLEMS['bad-link']);
    if (calendars.some((calendar) => calendar.url === link)) {
      return setProblem('That calendar has already been added.');
    }
    setProblem('');
    setChecking(true);
    try {
      const text = await fetchFeed(link);
      let feed;
      try {
        feed = parseFeed(text);
      } catch {
        throw new FeedFailure('not-a-calendar');
      }
      setFound({ url: link, events: feed.eventCount });
      setName(feed.name ?? 'My calendar');
      setColour(pickColour(calendars.map((calendar) => calendar.colour)));
    } catch (error) {
      setProblem(PROBLEMS[error instanceof FeedFailure ? error.problem : 'unreachable']);
    } finally {
      setChecking(false);
    }
  };

  const add = (event: FormEvent) => {
    event.preventDefault();
    onAdd({
      id: crypto.randomUUID(),
      schemaVersion: 1,
      name: name.trim() || 'My calendar',
      url: found!.url,
      colour,
      createdAt: Date.now(),
    });
    setUrl('');
    setFound(null);
  };

  return (
    <>
      <form className="form" onSubmit={check} noValidate>
        <label>
          Calendar link (iCal or .ics)
          <input
            type="url"
            value={url}
            autoComplete="off"
            placeholder="https://…/basic.ics"
            onChange={(e) => {
              setUrl(e.target.value);
              setFound(null);
              setProblem('');
            }}
          />
        </label>
        {!found && (
          <button type="submit" disabled={!url.trim() || checking}>
            {checking ? 'Checking…' : 'Check link'}
          </button>
        )}
      </form>
      {problem && <p role="alert">{problem}</p>}
      {found && (
        <form className="form" onSubmit={add}>
          <p role="status">
            Found {found.events} {found.events === 1 ? 'event' : 'events'}.
          </p>
          <label>
            Name
            <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Colour
            <select value={colour} onChange={(e) => setColour(e.target.value as Colour)}>
              {COLOURS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <button type="submit" className="primary">
            Add calendar
          </button>
        </form>
      )}
      <details>
        <summary>Where do I find the link?</summary>
        <ul>
          <li>
            <strong>Google:</strong> on a computer, Settings, pick the calendar, “Integrate
            calendar”, then copy “Secret address in iCal format”.
          </li>
          <li>
            <strong>Outlook:</strong> Settings, Calendar, Shared calendars, publish a calendar, then
            copy the ICS link.
          </li>
          <li>
            <strong>iCloud:</strong> in Calendar, share the calendar, turn on “Public Calendar” and
            copy the link.
          </li>
        </ul>
        <p>Treat the link like a password: anyone who has it can read that calendar.</p>
      </details>
    </>
  );
}

import { COLOURS, type Colour } from '@core/colours';
import { Dialog } from '@shared/Dialog';
import { AddCalendar } from './AddCalendar';
import type { FeedState } from './feedStore';
import { MAX_CALENDARS, PROBLEMS } from './subscription';
import { useSubscriptions } from './useSubscriptions';

const updated = (state: FeedState | undefined): string => {
  if (state?.loading) return 'Updating…';
  if (state?.problem) return PROBLEMS[state.problem];
  if (!state?.updatedAt) return 'Not updated yet';
  return `Updated ${new Date(state.updatedAt).toLocaleString('en-AU', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })}`;
};

export default function CalendarsDialog({ onClose }: { onClose: () => void }) {
  const { status, retry, calendars, feeds, fetchFeed, save, remove, refresh } = useSubscriptions();

  return (
    <Dialog title="Calendars" onClose={onClose}>
      {status === 'loading' && <p>Loading calendars…</p>}
      {status === 'failed' && (
        <p>
          Calendars could not be loaded. <button onClick={retry}>Try again</button>
        </p>
      )}
      {status === 'ready' && (
        <>
          <ul className="calendars">
            {calendars.map((calendar) => (
              <li key={calendar.id} className={`colour-${calendar.colour}`}>
                <div className="calendars__row">
                  <input
                    type="checkbox"
                    checked={!calendar.hidden}
                    aria-label={`Show ${calendar.name}`}
                    onChange={() => save({ ...calendar, hidden: !calendar.hidden })}
                  />
                  <input
                    className="calendars__name"
                    aria-label={`Name of ${calendar.name}`}
                    defaultValue={calendar.name}
                    maxLength={60}
                    onBlur={(e) => {
                      const name = e.target.value.trim();
                      if (name && name !== calendar.name) save({ ...calendar, name });
                    }}
                  />
                  <select
                    aria-label={`Colour of ${calendar.name}`}
                    value={calendar.colour}
                    onChange={(e) => save({ ...calendar, colour: e.target.value as Colour })}
                  >
                    {COLOURS.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </div>
                <div className="calendars__row">
                  <small>{updated(feeds.get(calendar.id))}</small>
                  {fetchFeed && <button onClick={() => refresh(calendar)}>Refresh</button>}
                  <button className="danger" onClick={() => remove(calendar.id)}>
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {!fetchFeed && <p>Calendar sync has not been set up for this planner yet.</p>}
          {fetchFeed && calendars.length >= MAX_CALENDARS && (
            <p>You have {MAX_CALENDARS} calendars, the most allowed. Remove one to add another.</p>
          )}
          {fetchFeed && calendars.length < MAX_CALENDARS && (
            <AddCalendar fetchFeed={fetchFeed} calendars={calendars} onAdd={save} />
          )}
        </>
      )}
    </Dialog>
  );
}

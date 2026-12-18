import { useState } from 'react';
import { Link } from 'react-router';
import { useAgenda } from '@core/agenda/useAgenda';
import { periodOf } from '@core/dates/period';
import { toMinutes, toTime } from '@core/dates/time';
import { useNow, useToday } from '@core/dates/useNow';
import { LoadState } from '@shared/LoadState';
import { EventDialog, type EventTarget } from './EventDialog';
import { hourLabel } from './format';
import { hourRange, isTimed, place } from './layout';
import { TimelineCard } from './TimelineCard';
import './calendar.css';

/** Cards are about this long on the track, so those closer together go on separate rows. */
const CARD_MINUTES = 180;

export default function DayTimeline() {
  const today = useToday();
  const now = useNow();
  const agenda = useAgenda([today]);
  const [target, setTarget] = useState<EventTarget | null>(null);

  if (agenda.status !== 'ready') {
    return <LoadState what="Schedule" failed={agenda.status === 'failed'} onRetry={agenda.retry} />;
  }

  const timed = agenda.items.filter(isTimed);
  const untimed = agenda.items.filter((item) => !isTimed(item));
  const [from, to] = hourRange(timed, 6, 24);
  const span = (to - from) * 60;
  const position = (minutes: number) =>
    Math.min(100, Math.max(0, ((minutes - from * 60) / span) * 100));

  const cards = place(timed, CARD_MINUTES);
  const rows = Math.max(1, ...cards.map((card) => card.columns));
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  const nextHour = toTime(Math.min(23, now.getHours() + 1) * 60);
  const labels = Array.from(
    { length: Math.floor((to - from - 1) / 3) },
    (_, i) => from + (i + 1) * 3,
  );

  const open = (sourceId: string | undefined, start: string) =>
    setTarget({ id: sourceId, date: today, start });

  return (
    <div className={`timeline timeline--${periodOf(now.getHours())}`}>
      <header className="timeline__head">
        <h2>Today's schedule</h2>
        <Link to="/calendar">Open day</Link>
        <button className="round" onClick={() => open(undefined, nextHour)}>
          <span aria-hidden="true">+</span>
          <span className="visually-hidden">Add event</span>
        </button>
      </header>
      {agenda.items.length === 0 && <p>Nothing scheduled. Enjoy the open sky.</p>}
      {untimed.length > 0 && <p>Any time: {untimed.map((item) => item.title).join(', ')}</p>}
      <div className="timeline__scroll">
        <div className="timeline__track" style={{ height: `${3 + rows * 3.5}rem` }}>
          <span
            className="timeline__sun"
            style={{ left: `${position(minutesNow)}%` }}
            title={`Now ${toTime(minutesNow)}`}
          />
          <ul>
            {cards.map(({ item, column }) => (
              <li
                key={item.id}
                style={{
                  left: `min(${position(toMinutes(item.start))}%, calc(100% - 8.5rem))`,
                  top: `${column * 3.5}rem`,
                }}
              >
                <TimelineCard item={item} onOpen={() => open(item.sourceId, item.start)} />
              </li>
            ))}
          </ul>
          {labels.map((hour) => (
            <span
              key={hour}
              className="timeline__hour"
              style={{ left: `${position(hour * 60)}%` }}
              aria-hidden="true"
            >
              {hourLabel(hour)}
            </span>
          ))}
        </div>
      </div>
      {target && <EventDialog target={target} onClose={() => setTarget(null)} />}
    </div>
  );
}

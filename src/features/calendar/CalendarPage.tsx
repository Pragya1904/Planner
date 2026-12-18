import { useState } from 'react';
import { useAgenda } from '@core/agenda/useAgenda';
import { addDays, startOfWeek, type DayKey } from '@core/dates/day';
import { timeOf } from '@core/dates/time';
import { useNow, useToday } from '@core/dates/useNow';
import { LoadState } from '@shared/LoadState';
import { useMediaQuery } from '@shared/useMediaQuery';
import { EventDialog, type EventTarget } from './EventDialog';
import { formatDay } from './format';
import { WeekGrid } from './WeekGrid';
import './calendar.css';

export default function CalendarPage() {
  const today = useToday();
  const now = timeOf(useNow());
  const single = useMediaQuery('(max-width: 640px)');
  const [picked, setPicked] = useState<DayKey | null>(null);
  const [target, setTarget] = useState<EventTarget | null>(null);

  const anchor = picked ?? today;
  const first = single ? anchor : startOfWeek(anchor);
  const days = Array.from({ length: single ? 1 : 7 }, (_, index) => addDays(first, index));
  const agenda = useAgenda(days);

  const last = days.at(-1)!;
  const short = { day: 'numeric', month: 'short' } as const;
  const step = single ? 1 : 7;
  const unit = single ? 'day' : 'week';

  return (
    <>
      <header className="calendar-head">
        <h1>
          {single
            ? formatDay(anchor, { weekday: 'short', ...short })
            : `${formatDay(first, short)} – ${formatDay(last, short)}`}
        </h1>
        <div className="row">
          <button className="round" onClick={() => setPicked(addDays(anchor, -step))}>
            <span aria-hidden="true">‹</span>
            <span className="visually-hidden">Previous {unit}</span>
          </button>
          <button onClick={() => setPicked(null)}>Today</button>
          <button className="round" onClick={() => setPicked(addDays(anchor, step))}>
            <span aria-hidden="true">›</span>
            <span className="visually-hidden">Next {unit}</span>
          </button>
          <button
            className="primary"
            onClick={() =>
              setTarget({ date: days.includes(today) ? today : first, start: '09:00' })
            }
          >
            Add event
          </button>
        </div>
      </header>

      {agenda.status !== 'ready' ? (
        <LoadState what="Calendar" failed={agenda.status === 'failed'} onRetry={agenda.retry} />
      ) : (
        <section className="panel calendar-panel">
          <WeekGrid
            days={days}
            items={agenda.items}
            today={today}
            now={now}
            onAdd={(date, start) => setTarget({ date, start })}
            onOpen={(item) =>
              setTarget({ id: item.sourceId, date: item.day, start: item.start ?? '09:00' })
            }
          />
        </section>
      )}
      {target && <EventDialog target={target} onClose={() => setTarget(null)} />}
    </>
  );
}

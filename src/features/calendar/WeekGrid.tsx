import type { MouseEvent } from 'react';
import type { AgendaItem } from '@core/agenda/agenda';
import { dayOfMonth, type DayKey } from '@core/dates/day';
import { toMinutes, toTime } from '@core/dates/time';
import { formatDay, hourLabel } from './format';
import { hourRange, isTimed, place } from './layout';
import { useScrollTo } from './useScrollTo';

const HOUR = 48;

interface Props {
  days: DayKey[];
  items: AgendaItem[];
  today: DayKey;
  now: string;
  onAdd: (date: DayKey, start: string) => void;
  onOpen: (item: AgendaItem) => void;
}

export function WeekGrid({ days, items, today, now, onAdd, onOpen }: Props) {
  const [from, to] = hourRange(items.filter(isTimed));
  const top = (minutes: number) => ((minutes - from * 60) / 60) * HOUR;
  const hours = Array.from({ length: to - from }, (_, index) => from + index);
  const scroller = useScrollTo(days[0]!);

  /** A click on an empty part of a day starts an event at that half hour. */
  const addAt = (day: DayKey) => (event: MouseEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    const offset = event.clientY - event.currentTarget.getBoundingClientRect().top;
    onAdd(day, toTime(from * 60 + Math.floor((offset / HOUR) * 2) * 30));
  };

  return (
    <div className="week__scroll" ref={scroller}>
      <div
        className="week"
        style={{
          gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(${days.length > 1 ? '6rem' : '0px'}, 1fr))`,
        }}
      >
        <span className="week__corner" />
        {days.map((day) => (
          <h2
            key={day}
            className={day === today ? 'week__day week__day--today' : 'week__day'}
            data-scroll-to={day === today || undefined}
          >
            <span>{formatDay(day, { weekday: 'short' })}</span>
            <span className="week__number">{dayOfMonth(day)}</span>
          </h2>
        ))}

        <span className="week__corner" />
        {days.map((day) => (
          <ul key={day} className="week__untimed" aria-label={`Any time on ${day}`}>
            {items
              .filter((item) => item.day === day && !isTimed(item))
              .map((item) => (
                <li key={item.id}>
                  <Block item={item} onOpen={onOpen} />
                </li>
              ))}
          </ul>
        ))}

        <div className="week__hours" aria-hidden="true">
          {hours.map((hour) => (
            <span key={hour} style={{ height: HOUR }}>
              {hourLabel(hour)}
            </span>
          ))}
        </div>
        {days.map((day) => (
          // The Add event button does the same from the keyboard.
          <div
            key={day}
            className="week__column"
            data-testid={`column-${day}`}
            style={{ height: (to - from) * HOUR, backgroundSize: `100% ${HOUR}px` }}
            onClick={addAt(day)}
          >
            {place(items.filter(isTimed).filter((item) => item.day === day)).map((entry) => (
              <div
                key={entry.item.id}
                className="week__slot"
                style={{
                  top: top(entry.from),
                  height: top(entry.to) - top(entry.from),
                  left: `${(entry.column / entry.columns) * 100}%`,
                  width: `${100 / entry.columns}%`,
                }}
              >
                <Block item={entry.item} onOpen={onOpen} />
              </div>
            ))}
            {day === today && toMinutes(now) >= from * 60 && toMinutes(now) <= to * 60 && (
              <span
                className="week__now"
                style={{ top: top(toMinutes(now)) }}
                title={`Now ${now}`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Events open for editing; to-dos can be ticked; habits are only shown. */
function Block({ item, onOpen }: { item: AgendaItem; onOpen: (item: AgendaItem) => void }) {
  // Half an hour has room for one line only.
  const short = item.start && (!item.end || toMinutes(item.end) - toMinutes(item.start) <= 30);
  const className = `block colour-${item.colour}${item.done ? ' block--done' : ''}${short ? ' block--short' : ''}`;
  const text = (
    <>
      <strong>{item.title}</strong>
      {item.start && (
        <small>
          {item.start}
          {(item.kind === 'event' || item.kind === 'external') && ` – ${item.end}`}
        </small>
      )}
    </>
  );

  if (item.kind === 'event') {
    return (
      <button type="button" className={className} onClick={() => onOpen(item)}>
        {text}
      </button>
    );
  }
  if (item.toggle) {
    return (
      <label className={className}>
        <input type="checkbox" checked={Boolean(item.done)} onChange={item.toggle} />
        {text}
      </label>
    );
  }
  return (
    <div className={className} title={item.from && `${item.title} (${item.from})`}>
      {text}
      {item.done && <span className="visually-hidden">done</span>}
    </div>
  );
}

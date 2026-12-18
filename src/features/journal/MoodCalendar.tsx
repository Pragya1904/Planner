import { useState } from 'react';
import type { DayKey } from '@core/dates/day';
import { dayOfMonth } from '@core/dates/day';
import type { MoodDay } from '@core/mood/useMood';
import { moodFor } from '@shared/moods';
import { dayName, firstOfMonth, monthCells, monthName, nextMonth, previousMonth } from './journal';

interface Props {
  today: DayKey;
  moods: MoodDay[];
}

export function MoodCalendar({ today, moods }: Props) {
  const [month, setMonth] = useState(() => firstOfMonth(today));

  return (
    <>
      <div className="calendar__nav">
        <button className="round" onClick={() => setMonth(previousMonth(month))}>
          ‹<span className="visually-hidden">Previous month</span>
        </button>
        <h2 aria-live="polite">{monthName(month)}</h2>
        <button
          className="round"
          onClick={() => setMonth(nextMonth(month))}
          disabled={month >= firstOfMonth(today)}
        >
          ›<span className="visually-hidden">Next month</span>
        </button>
      </div>
      <ol className="calendar">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, index) => (
          <li key={index} className="calendar__weekday" aria-hidden="true">
            {letter}
          </li>
        ))}
        {monthCells(month).map((day, index) => {
          if (!day) return <li key={index} aria-hidden="true" />;
          const mood = moodFor(moods.find((item) => item.id === day)?.mood);
          return (
            <li
              key={day}
              className={day === today ? 'calendar__day calendar__day--today' : 'calendar__day'}
              title={`${dayName(day)}: ${mood?.label ?? 'no check-in'}`}
            >
              <span>{dayOfMonth(day)}</span>
              <span aria-hidden="true">{mood?.face}</span>
              <span className="visually-hidden">{mood?.label}</span>
            </li>
          );
        })}
      </ol>
    </>
  );
}

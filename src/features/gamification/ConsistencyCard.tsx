import { ACTIVITY } from '@core/activity/useRecordActivity';
import type { ActivityDay } from '@core/activity/activity';
import { useCollection } from '@core/data/DataContext';
import { useToday } from '@core/dates/useNow';
import { grid, WEEKS } from './consistency';
import './gamification.css';

export default function ConsistencyCard() {
  const { status, items, retry } = useCollection<ActivityDay>(ACTIVITY);
  const today = useToday();

  if (status === 'failed') {
    return (
      <p>
        Consistency could not be loaded. <button onClick={retry}>Try again</button>
      </p>
    );
  }
  if (status === 'loading') return <p>Loading consistency…</p>;

  const columns = grid(items, today);
  const active = columns.flat().filter((cell) => cell.level > 0).length;

  return (
    <>
      <h2>Consistency, last {WEEKS} weeks</h2>
      <p className="muted">
        {active} active {active === 1 ? 'day' : 'days'}
      </p>
      <svg
        className="heatmap"
        viewBox={`0 0 ${WEEKS * 12} 84`}
        role="img"
        aria-label={`Habits completed on ${active} days in the last ${WEEKS} weeks`}
      >
        {columns.map((week, x) =>
          week.map((cell, y) => (
            <rect
              key={cell.day}
              className={`heatmap__cell heatmap__cell--${cell.level}`}
              x={x * 12}
              y={y * 12}
              width="10"
              height="10"
              rx="2.5"
            >
              <title>{cell.day}</title>
            </rect>
          )),
        )}
      </svg>
    </>
  );
}

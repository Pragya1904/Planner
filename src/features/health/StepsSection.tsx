import { useState } from 'react';
import { dayOfMonth } from '@core/dates/day';
import { formatSteps, stepHistory } from './health';
import { StepsInput } from './StepsInput';
import { useSteps } from './useSteps';

/** History of the last two weeks, and corrections for any earlier day. */
export function StepsSection({ steps }: { steps: ReturnType<typeof useSteps> }) {
  const { today, days, target, setSteps, setTarget } = steps;
  const [picked, setPicked] = useState<string | null>(null);
  const day = picked ?? today;
  const history = stepHistory(days, today);
  const top = Math.max(target, ...history.map((item) => item.steps));

  return (
    <section className="panel">
      <h2>Steps</h2>
      <ol className="history" aria-label="Steps over the last 14 days">
        {history.map((item) => (
          <li key={item.day} title={`${item.day}: ${formatSteps(item.steps)}`}>
            <span className="history__bar">
              <span
                className={
                  item.steps >= target ? 'history__fill history__fill--met' : 'history__fill'
                }
                style={{ height: `${(item.steps / top) * 100}%` }}
              />
            </span>
            <span aria-hidden="true">{dayOfMonth(item.day)}</span>
            <span className="visually-hidden">
              {item.day}: {formatSteps(item.steps)} steps
            </span>
          </li>
        ))}
      </ol>
      <div className="row">
        <label>
          Day
          <input
            type="date"
            value={day}
            max={today}
            onChange={(e) =>
              setPicked(e.target.value && e.target.value < today ? e.target.value : null)
            }
          />
        </label>
        <div className="history__entry">
          <span aria-hidden="true">Steps</span>
          <StepsInput
            key={day}
            label="Steps on that day"
            value={days.find((item) => item.id === day)?.steps}
            onSave={(next) => setSteps(day, next)}
          />
        </div>
        <label>
          Daily target
          <input
            type="number"
            min={1}
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
          />
        </label>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { XP } from '@core/activity/activity';
import { useRecordActivity } from '@core/activity/useRecordActivity';
import { useCollection } from '@core/data/DataContext';
import { useToday } from '@core/dates/useNow';
import { clamp, DEFAULT_TARGET, MAX_GLASSES, type WaterDay, type WaterSettings } from './water';
import { Glass } from './Glass';
import './water.css';

export default function WaterCard() {
  const days = useCollection<WaterDay>('waterDays');
  const settings = useCollection<WaterSettings>('waterSettings');
  const today = useToday();
  const [pours, setPours] = useState(0);

  const ready = days.status === 'ready' && settings.status === 'ready';
  const goal = settings.items[0]?.target ?? DEFAULT_TARGET;
  const reached = (day: string) => (days.items.find((d) => d.id === day)?.glasses ?? 0) >= goal;
  useRecordActivity(
    today,
    reached(today) ? { set: { water: XP.water } } : { clear: ['water'] },
    days.items
      .filter((day) => day.id < today && reached(day.id))
      .map((day) => [day.id, { set: { water: XP.water } }]),
    ready,
  );

  if (days.status === 'failed' || settings.status === 'failed') {
    return (
      <p>
        Water could not be loaded.{' '}
        <button
          onClick={() => {
            days.retry();
            settings.retry();
          }}
        >
          Try again
        </button>
      </p>
    );
  }
  if (days.status === 'loading' || settings.status === 'loading') return <p>Loading water…</p>;

  const glasses = days.items.find((day) => day.id === today)?.glasses ?? 0;
  const level = Math.min(1, glasses / goal);
  const drink = (next: number) =>
    days.save({ id: today, schemaVersion: 1, glasses: clamp(next, 0, MAX_GLASSES) });

  return (
    <>
      <h2>Drink water</h2>
      <p aria-live="polite">
        <strong>{glasses}</strong> of {goal} glasses{level >= 1 && ' 🎉'}
      </p>
      <Glass level={level} pours={pours} />
      <div className="water-actions">
        <button className="round" onClick={() => drink(glasses - 1)} disabled={glasses === 0}>
          − <span className="visually-hidden">Remove a glass</span>
        </button>
        <button
          className="pour"
          onClick={() => {
            setPours(pours + 1);
            drink(glasses + 1);
          }}
        >
          + Pour a glass
        </button>
      </div>
      <label className="water-target">
        Daily target
        <input
          type="number"
          min={1}
          max={MAX_GLASSES}
          value={goal}
          onChange={(e) =>
            settings.save({
              id: 'water',
              schemaVersion: 1,
              target: clamp(Number(e.target.value), 1, MAX_GLASSES),
            })
          }
        />
      </label>
    </>
  );
}

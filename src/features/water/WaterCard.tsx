import { useCollection } from '@core/data/DataContext';
import { useToday } from '@core/dates/useNow';
import { clamp, DEFAULT_TARGET, MAX_GLASSES, type WaterDay, type WaterSettings } from './water';

export default function WaterCard() {
  const days = useCollection<WaterDay>('waterDays');
  const settings = useCollection<WaterSettings>('waterSettings');
  const today = useToday();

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
  const target = settings.items[0]?.target ?? DEFAULT_TARGET;
  const level = Math.min(1, glasses / target);
  const drink = (next: number) =>
    days.save({ id: today, schemaVersion: 1, glasses: clamp(next, 0, MAX_GLASSES) });

  return (
    <>
      <h2>Drink water</h2>
      <p aria-live="polite">
        <strong>{glasses}</strong> of {target} glasses{level >= 1 && ' 🎉'}
      </p>
      <svg className="glass" viewBox="0 0 100 130" aria-hidden="true">
        <clipPath id="glass-shape">
          <path d="M12 6 H88 L78 124 H22 Z" />
        </clipPath>
        <g clipPath="url(#glass-shape)">
          <rect
            className="glass__water"
            x="0"
            y="6"
            width="100"
            height="118"
            style={{ transform: `scaleY(${level})` }}
          />
        </g>
        <path className="glass__outline" d="M12 6 H88 L78 124 H22 Z" />
      </svg>
      <div className="row row--centre">
        <button onClick={() => drink(glasses - 1)} disabled={glasses === 0}>
          − <span className="visually-hidden">Remove a glass</span>
        </button>
        <button className="primary" onClick={() => drink(glasses + 1)}>
          + Pour a glass
        </button>
      </div>
      <label className="water-target">
        Daily target
        <input
          type="number"
          min={1}
          max={MAX_GLASSES}
          value={target}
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

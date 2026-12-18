import { useUser } from '@core/auth/UserContext';
import { useNow } from '@core/dates/useNow';
import { useProgress } from '@core/progress/progressStore';
import { Flower } from './Flower';
import { Landscape } from './Landscape';
import { greeting, periodOf } from './timeOfDay';
import './scenery.css';

const PETALS = Array.from({ length: 24 }, (_, index) => index);

export default function SceneryBanner() {
  const now = useNow();
  const user = useUser();
  const items = useProgress();
  const period = periodOf(now.getHours());
  const bloomed = items.filter((item) => item.done).length;
  const allDone = items.length > 0 && bloomed === items.length;
  const best = Math.max(0, ...items.map((item) => item.streak ?? 0));
  const date = now.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className={`scene scene--${period}`}>
      <div className="scene__stars" aria-hidden="true" />
      <div className="scene__sun" aria-hidden="true" />
      <div className="scene__cloud scene__cloud--one" aria-hidden="true" />
      <div className="scene__cloud scene__cloud--two" aria-hidden="true" />
      <svg className="scene__balloon" viewBox="0 0 30 46" aria-hidden="true">
        <path fill="#fbf5f2" d="M15 1 C33 1 31 23 18 33 H12 C-1 23 -3 1 15 1Z" />
        <path fill="#b65560" d="M15 1 C24 6 24 24 17 33 H13 C6 24 6 6 15 1Z" />
        <path fill="#5d8a69" d="M15 1 C19 6 19 24 16 33 H14 C11 24 11 6 15 1Z" />
        <path stroke="#8f5232" fill="none" d="M12 33 L13 39 M18 33 L17 39" />
        <rect x="11" y="39" width="8" height="6" rx="1" fill="#8f5232" />
      </svg>
      <svg className="scene__birds" viewBox="0 0 60 20" aria-hidden="true">
        <path d="M2 10 q5 -6 9 0 q4 -6 9 0 M30 6 q4 -5 7 0 q3 -5 7 0" />
      </svg>
      {best > 0 && <p className="scene__badge">🔥 {best} in a row</p>}
      <header className="scene__text">
        <p className="scene__greeting">
          {greeting[period]}, {user.name.split(' ')[0]}
        </p>
        <p>
          {date}
          {items.length > 0 && ` · ${bloomed} of ${items.length} in bloom`}
        </p>
        {allDone && (
          <p className="scene__cheer" role="status">
            Every habit done today 🎉
          </p>
        )}
      </header>
      <Landscape />
      <div className="scene__flowers">
        {items.map((item, index) => (
          <Flower key={item.id} item={item} height={[7.5, 9, 6.5, 8.5, 7][index % 5]!} />
        ))}
      </div>
      {allDone && (
        <div className="scene__shower" aria-hidden="true">
          {PETALS.map((index) => (
            <span
              key={index}
              style={{
                left: `${(index * 41) % 100}%`,
                animationDelay: `${(index % 8) * 0.18}s`,
                background: `var(--${items[index % items.length]?.colour})`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

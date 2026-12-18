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
  const date = now.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className={`scene scene--${period}`}>
      <div className="scene__sun" aria-hidden="true" />
      <div className="scene__cloud scene__cloud--one" aria-hidden="true" />
      <div className="scene__cloud scene__cloud--two" aria-hidden="true" />
      <svg className="scene__balloon" viewBox="0 0 30 44" aria-hidden="true">
        <path fill="#c4526f" d="M15 1 C32 1 30 22 18 31 H12 C0 22 -2 1 15 1Z" />
        <path fill="#f6cdba" d="M15 1 C22 6 22 24 17 31 H13 C8 24 8 6 15 1Z" />
        <path stroke="#8f5232" fill="none" d="M12 31 L13 37 M18 31 L17 37" />
        <rect x="11" y="37" width="8" height="6" rx="1" fill="#8f5232" />
      </svg>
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
        {items.map((item) => (
          <Flower key={item.id} item={item} />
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

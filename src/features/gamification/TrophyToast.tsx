import { useEffect } from 'react';
import { useTrophies } from './useTrophies';

export function TrophyToast() {
  const { fresh, dismiss } = useTrophies();
  const [first] = fresh;
  const showing = fresh.map((trophy) => trophy.id).join();

  useEffect(() => {
    if (!showing) return;
    const timer = setTimeout(dismiss, 8000);
    return () => clearTimeout(timer);
    // dismiss is recreated on every render; the countdown restarts only for new trophies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showing]);

  if (!first) return null;

  return (
    <div className="toast" role="status">
      <span aria-hidden="true">🏆</span>
      <div>
        <strong>
          {fresh.length === 1
            ? `Trophy unlocked: ${first.title}`
            : `${fresh.length} trophies unlocked`}
        </strong>
        <p>{fresh.length === 1 ? first.description : fresh.map((t) => t.title).join(', ')}</p>
      </div>
      <button aria-label="Dismiss" onClick={dismiss}>
        ✕
      </button>
    </div>
  );
}

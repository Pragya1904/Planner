import { useTrophies } from './useTrophies';

export function TrophyToast() {
  const { fresh, dismiss } = useTrophies();
  const [first] = fresh;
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

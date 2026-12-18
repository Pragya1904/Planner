/** Shows how far a habit is today; at 100% the middle fills and shows a tick. */
export function HabitRing({ level, emoji }: { level: number; emoji: string }) {
  const complete = level >= 1;

  return (
    <span className="ring" data-progress={Math.round(level * 100)} aria-hidden="true">
      <svg viewBox="0 0 36 36">
        <circle className="ring__track" cx="18" cy="18" r="15.5" />
        {level > 0 && (
          <circle
            className="ring__value"
            cx="18"
            cy="18"
            r="15.5"
            pathLength="100"
            strokeDasharray={`${level * 100} 100`}
          />
        )}
        {complete && (
          <>
            <circle className="ring__fill" cx="18" cy="18" r="13" />
            <path className="ring__tick" d="M11.5 18.5l4.500 4.500 8.500-9.500" />
          </>
        )}
      </svg>
      {!complete && <span className="ring__emoji">{emoji}</span>}
    </span>
  );
}

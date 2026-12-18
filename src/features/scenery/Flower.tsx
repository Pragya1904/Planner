import type { ProgressItem } from '@core/progress/progressStore';

const PETALS = [0, 60, 120, 180, 240, 300];

/** A bud until the habit is done, then a bloom in the habit's colour. */
export function Flower({ item }: { item: ProgressItem }) {
  const name = `${item.label}: ${item.done ? 'in bloom' : 'bud'}`;

  return (
    <svg
      className={item.done ? 'flower flower--bloom' : 'flower'}
      viewBox="0 0 40 80"
      role="img"
      aria-label={name}
      style={{ color: `var(--${item.colour})` }}
    >
      <title>{name}</title>
      <path className="flower__stem" d="M20 80 Q17 55 20 26" />
      <path className="flower__leaf" d="M19 60 Q5 56 6 44 Q18 46 19 60Z" />
      <g className="flower__head">
        {item.done ? (
          <>
            {PETALS.map((angle) => (
              <ellipse
                key={angle}
                cx="20"
                cy="15"
                rx="6"
                ry="10"
                transform={`rotate(${angle} 20 24)`}
              />
            ))}
            <circle className="flower__centre" cx="20" cy="24" r="5" />
          </>
        ) : (
          <path d="M20 14 Q29 24 20 32 Q11 24 20 14Z" />
        )}
      </g>
    </svg>
  );
}

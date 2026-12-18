import './plant.css';

const SPECIES = ['daisy', 'tulip', 'pansy', 'spike'] as const;

/** The same seed always grows the same kind of flower, so a tile and the meadow match. */
export const speciesOf = (seed: string) =>
  SPECIES[[...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0) % SPECIES.length]!;

function Head({ species }: { species: (typeof SPECIES)[number] }) {
  if (species === 'tulip') {
    return <path d="M10 14 L14 22 L20 12 L26 22 L30 14 Q32 34 20 35 Q8 34 10 14Z" />;
  }
  if (species === 'spike') {
    return <path d="M20 4 Q28 20 26 36 H14 Q12 20 20 4Z" />;
  }
  const petals =
    species === 'pansy' ? [0, 72, 144, 216, 288] : [0, 45, 90, 135, 180, 225, 270, 315];
  const [rx, ry, cy] = species === 'pansy' ? [8, 8.5, 16] : [4, 9, 15];

  return (
    <>
      {petals.map((angle) => (
        <ellipse key={angle} cx="20" cy={cy} rx={rx} ry={ry} transform={`rotate(${angle} 20 24)`} />
      ))}
      <circle className="plant__centre" cx="20" cy="24" r="4.5" />
    </>
  );
}

interface Props {
  seed: string;
  colour: string;
  bloomed: boolean;
  /** Read out by screen readers; leave out when the plant is only decoration. */
  label?: string;
  className?: string;
}

/** A sprout until the habit is done, then a flower in the habit's colour. */
export function Plant({ seed, colour, bloomed, label, className = '' }: Props) {
  return (
    <svg
      className={`plant colour-${colour} ${bloomed ? 'plant--bloom' : ''} ${className}`}
      viewBox="0 0 40 90"
      preserveAspectRatio="xMidYMax meet"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {bloomed ? (
        <>
          <path className="plant__stem" d="M20 90 Q18 60 20 30" />
          <path className="plant__leaf" d="M19 68 Q4 66 3 53 Q18 54 19 68Z" />
          <path className="plant__leaf" d="M20 76 Q35 72 36 61 Q22 62 20 76Z" />
          <g className="plant__head">
            <Head species={speciesOf(seed)} />
          </g>
        </>
      ) : (
        <>
          <path className="plant__stem" d="M20 90 Q19 80 20 68" />
          <path className="plant__leaf" d="M20 74 Q9 74 8 63 Q19 63 20 74Z" />
          <path className="plant__leaf" d="M20 70 Q31 70 32 59 Q21 59 20 70Z" />
        </>
      )}
    </svg>
  );
}

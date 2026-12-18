const BRANCHES = [
  'M100 150 Q80 125 55 112',
  'M100 135 Q122 112 150 100',
  'M100 115 Q82 92 70 70',
  'M100 105 Q118 80 130 58',
  'M100 92 Q100 68 98 45',
  'M75 122 Q62 105 45 95',
  'M128 108 Q140 90 162 80',
];
const BLOSSOM = ['#e99ab3', '#f4cad6', '#7fae7a', '#a9cda4', '#fbe4ea'];

/** Blossom positions are calculated, so the same level always draws the same tree. */
function blossoms(count: number, spread: number) {
  return Array.from({ length: count }, (_, index) => {
    const angle = index * 2.399963;
    const distance = Math.sqrt((index + 0.5) / count);
    return {
      x: 100 + Math.cos(angle) * distance * 72 * spread,
      y: 85 + Math.sin(angle) * distance * 52 * spread,
      fill: BLOSSOM[(index * 7) % BLOSSOM.length]!,
      size: 5 + (index % 4),
    };
  });
}

/** Grows taller, then bushier, as the level rises. */
export function Tree({ level }: { level: number }) {
  const growth = Math.min(1, 0.55 + (level - 1) * 0.065);
  const branches = BRANCHES.slice(0, Math.max(0, level - 1));
  const leaves = blossoms(Math.min(150, 14 + (level - 1) * 12), Math.min(1, 0.4 + level * 0.055));

  return (
    <svg className="tree" viewBox="0 0 200 215" aria-hidden="true">
      <ellipse cx="100" cy="196" rx="82" ry="15" fill="#a9cda4" />
      <ellipse cx="100" cy="192" rx="62" ry="10" fill="#7fae7a" />
      <g
        className="tree__grow"
        style={{ transform: `scale(${growth})`, transformOrigin: '100px 192px' }}
      >
        <path d="M92 192 Q99 150 97 90 H103 Q101 150 108 192Z" fill="#7a5a48" />
        {branches.map((path) => (
          <path key={path} d={path} stroke="#7a5a48" strokeWidth="4" fill="none" />
        ))}
        {leaves.map((leaf, index) => (
          <ellipse
            key={index}
            cx={leaf.x}
            cy={leaf.y}
            rx={leaf.size}
            ry={leaf.size * 0.75}
            fill={leaf.fill}
          />
        ))}
      </g>
    </svg>
  );
}

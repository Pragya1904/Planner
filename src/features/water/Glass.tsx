const GLASS = 'M38 52 H162 L150 196 Q149 206 139 206 H61 Q51 206 50 196 Z';

/** A measuring glass with a jug that pours each time `pours` changes. */
export function Glass({ level, pours }: { level: number; pours: number }) {
  return (
    <svg className="glass" viewBox="0 0 200 214" aria-hidden="true">
      <defs>
        <clipPath id="glass-shape">
          <path d={GLASS} />
        </clipPath>
        <linearGradient id="glass-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9cc8ea" />
          <stop offset="1" stopColor="#5f93c4" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="207" rx="62" ry="5" fill="#000" opacity="0.08" />
      <path d={GLASS} fill="#fff" opacity="0.55" />
      <g clipPath="url(#glass-shape)">
        <g className="glass__water" style={{ transform: `translateY(${(1 - level) * 142}px)` }}>
          {level > 0 && (
            <path
              className="glass__wave"
              fill="url(#glass-water)"
              d="M-60 66 q20 -9 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V360 H-60Z"
            />
          )}
        </g>
      </g>
      <path d={GLASS} fill="none" stroke="#fff" strokeWidth="5" />
      <path d={GLASS} fill="none" stroke="#7d9bb8" strokeWidth="1.2" />
      {[80, 100, 120, 140, 160, 180].map((y, index) => (
        <path key={y} d={`M${index % 2 ? 140 : 134} ${y} h12`} stroke="#fff" strokeWidth="2" />
      ))}
      {pours > 0 && (
        <g key={pours} className="glass__pour">
          <path className="glass__stream" d="M122 32 Q108 42 108 190" />
          <g className="glass__jug">
            <path
              d="M120 30 L132 6 H176 L172 40 Q170 48 160 48 H142 Q132 48 130 40 Z"
              fill="#fff"
              stroke="#7d9bb8"
            />
            <path d="M128 24 H174 L172 40 Q170 48 160 48 H142 Q132 48 130 38Z" fill="#8dbde4" />
            <path d="M175 14 q16 4 -3 24" fill="none" stroke="#7d9bb8" strokeWidth="3" />
          </g>
        </g>
      )}
    </svg>
  );
}

const TREES = [40, 75, 108, 640, 672, 870, 905, 940, 972];

/** Original flat artwork: hills, a lake with a boat, pines and a cottage. */
export function Landscape() {
  return (
    <svg
      className="scene__land"
      viewBox="0 0 1000 130"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <path fill="#b9d3b0" d="M0 62 Q160 14 340 56 T700 50 T1000 40 V130 H0Z" />
      <path fill="#cfe4f2" d="M0 68 Q300 54 520 68 T1000 64 V96 H0Z" />
      <path fill="#fffdfb" d="M486 70 l14 -20 v20Z" />
      <path fill="#b5714a" d="M476 72 h36 l-7 8 h-22Z" />
      <path fill="#9bc294" d="M0 88 Q220 66 440 90 T860 84 T1000 82 V130 H0Z" />
      {TREES.map((x, index) => (
        <path
          key={x}
          fill={index % 2 ? '#5f8f68' : '#6fa076'}
          d={`M${x} ${48 + (index % 3) * 6} l16 40 h-32Z`}
        />
      ))}
      <g transform="translate(780 58)">
        <rect x="4" y="16" width="34" height="24" fill="#fbf5f2" />
        <path d="M0 18 L21 0 L42 18Z" fill="#c4526f" />
        <rect x="17" y="26" width="9" height="14" fill="#8f5232" />
      </g>
      <path fill="#7fae7a" d="M0 108 Q260 92 520 110 T1000 104 V130 H0Z" />
    </svg>
  );
}

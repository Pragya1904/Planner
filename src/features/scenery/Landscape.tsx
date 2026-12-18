/** Positions along the 1200-wide drawing. */
const PINES = [20, 46, 70, 98, 130, 158, 300, 330, 812, 840, 1030, 1058, 1084, 1150, 1180];
const SPROUTS = Array.from({ length: 34 }, (_, index) => 14 + index * 35.5);

const Pine = ({ x, size, fill }: { x: number; size: number; fill: string }) => (
  <path
    fill={fill}
    d={`M${x} ${112 - size} l${size * 0.22} ${size * 0.4} h-${size * 0.1} l${size * 0.24} ${size * 0.45} h-${size * 0.72} l${size * 0.24} -${size * 0.45} h-${size * 0.1}Z`}
  />
);

/** Original flat artwork: layered hills, a misty lake with a boat, pines and a cottage. */
export function Landscape() {
  return (
    <svg
      className="scene__land"
      viewBox="0 0 1200 190"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <path fill="#c3d8cc" d="M0 70 Q150 20 330 62 T660 66 Q800 40 960 60 T1200 48 V190 H0Z" />
      <path fill="#aecbb6" d="M0 92 Q190 56 420 88 T880 84 T1200 76 V190 H0Z" />
      <path fill="#d5e8f3" d="M0 98 Q300 82 600 96 T1200 90 V140 H0Z" />
      <path
        stroke="#fff"
        strokeWidth="2"
        opacity="0.7"
        d="M420 108 h90 M560 118 h140 M730 106 h60"
      />
      <path fill="#fffdfb" d="M646 100 l16 -24 v24Z" />
      <path fill="#b5714a" d="M634 102 h42 l-8 8 h-26Z" />
      <path fill="#9cc593" d="M0 118 Q200 92 430 122 Q640 140 860 108 T1200 110 V190 H0Z" />
      {PINES.map((x, index) => (
        <Pine key={x} x={x} size={34 + (index % 3) * 9} fill={index % 2 ? '#5d8a69' : '#6f9d79'} />
      ))}
      <g transform="translate(930 80)">
        <rect x="30" y="2" width="6" height="12" fill="#8f5232" />
        <rect x="4" y="18" width="36" height="24" fill="#fbf5f2" />
        <path d="M-2 20 L22 0 L46 20Z" fill="#b65560" />
        <rect x="18" y="28" width="9" height="14" fill="#8f5232" />
        <rect x="8" y="24" width="7" height="7" fill="#ffd97a" />
      </g>
      <path fill="#7fae7a" d="M0 140 Q280 114 600 144 T1200 132 V190 H0Z" />
      <path fill="#5f9266" d="M0 166 Q300 148 640 170 T1200 162 V190 H0Z" />
      {SPROUTS.map((x, index) => (
        <g key={x} stroke="#3f6b47" strokeWidth="1.5" fill="#4f7d55">
          <path fill="none" d={`M${x} ${178 - (index % 4) * 6} v-10`} />
          <path stroke="none" d={`M${x} ${172 - (index % 4) * 6} q-8 -1 -8 -8 q8 0 8 8`} />
          <path stroke="none" d={`M${x} ${170 - (index % 4) * 6} q8 -1 8 -8 q-8 0 -8 8`} />
        </g>
      ))}
    </svg>
  );
}

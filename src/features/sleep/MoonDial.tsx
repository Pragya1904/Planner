import { useRef, type PointerEvent } from 'react';
import { hoursFromPoint, MAX_HOURS } from './sleep';

interface Props {
  hours: number;
  onChange: (hours: number) => void;
}

/** Drag the moon along the arc; the slider underneath does the same from the keyboard. */
export function MoonDial({ hours, onChange }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const angle = Math.PI * (1 - hours / MAX_HOURS);
  const moon = { x: 110 + Math.cos(angle) * 90, y: 105 - Math.sin(angle) * 90 };

  const drag = (event: PointerEvent) => {
    if (event.type === 'pointerdown') svg.current?.setPointerCapture?.(event.pointerId);
    else if (!event.buttons) return;
    const box = svg.current!.getBoundingClientRect();
    const scale = box.width / 220;
    onChange(
      hoursFromPoint(event.clientX - box.left - 110 * scale, event.clientY - box.top - 105 * scale),
    );
  };

  return (
    <>
      <svg
        ref={svg}
        className="dial"
        viewBox="0 0 220 125"
        onPointerDown={drag}
        onPointerMove={drag}
        aria-hidden="true"
      >
        <path className="dial__track" d="M20 105 A90 90 0 0 1 200 105" />
        <path
          className="dial__value"
          d="M20 105 A90 90 0 0 1 200 105"
          pathLength="100"
          strokeDasharray={`${(hours / MAX_HOURS) * 100} 100`}
        />
        <circle className="dial__moon" cx={moon.x} cy={moon.y} r="13" />
      </svg>
      <input
        type="range"
        className="dial__slider"
        min={0}
        max={MAX_HOURS}
        step={0.5}
        value={hours}
        aria-label="Hours slept"
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </>
  );
}

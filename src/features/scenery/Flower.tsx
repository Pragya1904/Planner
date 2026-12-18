import type { ProgressItem } from '@core/progress/progressStore';
import { Plant } from '@shared/Plant';

export function Flower({ item, height }: { item: ProgressItem; height: number }) {
  const name = `${item.label}: ${item.done ? 'in bloom' : 'bud'}`;

  return (
    <span
      className="meadow__spot"
      style={{ height: `${item.done ? height : 3.5}rem` }}
      title={name}
    >
      <Plant seed={item.id} colour={item.colour} bloomed={item.done} label={name} />
    </span>
  );
}

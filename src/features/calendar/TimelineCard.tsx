import type { TimedItem } from './layout';

export function TimelineCard({ item, onOpen }: { item: TimedItem; onOpen: () => void }) {
  const className = `timeline__card colour-${item.colour}${item.done ? ' block--done' : ''}`;
  const text = (
    <span>
      <strong>{item.title}</strong>
      <small>{item.start}</small>
    </span>
  );

  if (item.kind === 'event') {
    return (
      <button type="button" className={className} onClick={onOpen}>
        {text}
      </button>
    );
  }
  if (item.toggle) {
    return (
      <label className={className}>
        <input type="checkbox" checked={Boolean(item.done)} onChange={item.toggle} />
        {text}
      </label>
    );
  }
  return (
    <div className={className} title={item.from && `${item.title} (${item.from})`}>
      {text}
    </div>
  );
}

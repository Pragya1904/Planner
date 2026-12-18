import { toTime } from '@core/dates/time';
import { useNow, useToday } from '@core/dates/useNow';
import { EventForm } from './EventForm';
import { useEvents } from './useEvents';

export default function QuickAddEvent({ onDone }: { onDone: () => void }) {
  const { status, save } = useEvents();
  const today = useToday();
  const now = useNow();
  if (status !== 'ready') return <p>Loading…</p>;

  return (
    <EventForm
      date={today}
      // The next whole hour.
      start={toTime(Math.min(23, now.getHours() + 1) * 60)}
      submitLabel="Add event"
      onSubmit={(details) => {
        save(details);
        onDone();
      }}
    />
  );
}

import type { DayKey } from '@core/dates/day';
import { Dialog } from '@shared/Dialog';
import { EventForm } from './EventForm';
import { useEvents } from './useEvents';

/** What the dialog was opened for: an existing event, or a new one at a day and time. */
export interface EventTarget {
  id?: string;
  date: DayKey;
  start: string;
}

export function EventDialog({ target, onClose }: { target: EventTarget; onClose: () => void }) {
  const { events, save, remove } = useEvents();
  const event = events.find((item) => item.id === target.id);

  return (
    <Dialog title={event ? 'Edit event' : 'New event'} onClose={onClose}>
      {event?.repeat && <p className="muted">Changes apply to every time in the series.</p>}
      <EventForm
        event={event}
        date={target.date}
        start={target.start}
        submitLabel={event ? 'Save event' : 'Add event'}
        onSubmit={(details) => {
          save(details, event);
          onClose();
        }}
      />
      {event && (
        <button
          className="danger"
          onClick={() => {
            remove(event);
            onClose();
          }}
        >
          {event.repeat ? 'Delete the whole series' : 'Delete event'}
        </button>
      )}
    </Dialog>
  );
}

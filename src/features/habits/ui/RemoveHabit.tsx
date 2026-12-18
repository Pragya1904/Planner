import { useState } from 'react';

/** Asks whether the past history should go too. */
export function RemoveHabit({ onRemove }: { onRemove: (keepHistory: boolean) => void }) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button type="button" className="danger" onClick={() => setAsking(true)}>
        Remove habit
      </button>
    );
  }

  return (
    <div role="group" aria-label="Remove habit" className="row">
      <p>Delete its past history too?</p>
      <button type="button" onClick={() => onRemove(true)}>
        Remove, keep history
      </button>
      <button type="button" className="danger" onClick={() => onRemove(false)}>
        Remove and delete history
      </button>
      <button type="button" onClick={() => setAsking(false)}>
        Cancel
      </button>
    </div>
  );
}

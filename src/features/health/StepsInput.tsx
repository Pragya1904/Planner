import { useState } from 'react';
import { MAX_STEPS, parseSteps } from './health';

interface Props {
  label: string;
  value: number | undefined;
  onSave: (steps: number) => void;
}

/** Saves on Enter or on leaving the field; an empty field leaves the count as it was. */
export function StepsInput({ label, value, onSave }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    const steps = parseSteps(draft ?? '');
    if (steps !== undefined && steps !== value) onSave(steps);
    setDraft(null);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        commit();
      }}
    >
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={MAX_STEPS}
        aria-label={label}
        placeholder="Add steps"
        value={draft ?? value ?? ''}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
      />
    </form>
  );
}

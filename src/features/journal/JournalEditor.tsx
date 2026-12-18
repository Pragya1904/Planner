import { useEffect, useRef, useState } from 'react';
import { hasContent, sameDraft, type Draft } from './journal';

interface Props {
  saved: Draft;
  onSave: (draft: Draft) => void;
}

/**
 * Today's writing. It is saved when you move away from a field or leave the page, rather than on
 * every key press.
 */
export function JournalEditor({ saved, onSave }: Props) {
  const [draft, setDraft] = useState(saved);
  const latest = useRef({ draft, saved, onSave });
  useEffect(() => {
    latest.current = { draft, saved, onSave };
  });

  const flush = () => {
    const { draft, saved, onSave } = latest.current;
    if (!sameDraft(draft, saved)) onSave(draft);
  };

  useEffect(() => {
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, []);

  return (
    <form
      className="journal__form"
      onBlur={flush}
      onSubmit={(e) => {
        e.preventDefault();
        flush();
      }}
    >
      <fieldset>
        <legend>Three good things</legend>
        {draft.good.map((value, index) => (
          <input
            key={index}
            aria-label={`Good thing ${index + 1}`}
            value={value}
            maxLength={200}
            onChange={(e) => setDraft({ ...draft, good: draft.good.with(index, e.target.value) })}
          />
        ))}
      </fieldset>
      <label>
        Anything else
        <textarea
          rows={6}
          value={draft.text}
          maxLength={5000}
          onChange={(e) => setDraft({ ...draft, text: e.target.value })}
        />
      </label>
      <div className="row">
        <button className="primary" disabled={sameDraft(draft, saved)}>
          Save
        </button>
        <span role="status" className="muted">
          {sameDraft(draft, saved) && hasContent(saved) ? 'Saved' : ''}
        </span>
      </div>
    </form>
  );
}

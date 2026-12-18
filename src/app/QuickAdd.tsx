import { Suspense, useEffect, useState } from 'react';
import { useRegistry } from '@core/features/RegistryContext';
import { Dialog } from '@shared/Dialog';
import { PlusIcon } from '@shared/icons';

/** Opens from the button or Cmd/Ctrl+K and offers whatever the features can add. */
export function QuickAdd() {
  const { quickAdds } = useRegistry();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(quickAdds[0]?.id);
  const form = quickAdds.find((option) => option.id === selected);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!form) return null;

  return (
    <>
      <button type="button" className="quick-add" onClick={() => setOpen(true)}>
        <span className="quick-add__icon">
          <PlusIcon />
        </span>
        <span className="quick-add__label">Quick add</span>
        <kbd aria-hidden="true">⌘K</kbd>
      </button>
      {open && (
        <Dialog title="Quick add" onClose={() => setOpen(false)}>
          <div className="row" role="group" aria-label="What to add">
            {quickAdds.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={option.id === selected}
                onClick={() => setSelected(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <Suspense fallback={<p>Loading…</p>}>
            <form.component key={form.id} onDone={() => setOpen(false)} />
          </Suspense>
        </Dialog>
      )}
    </>
  );
}

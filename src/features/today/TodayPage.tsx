import { Suspense } from 'react';
import { useRegistry } from '@core/features/RegistryContext';

export function TodayPage() {
  const { widgets } = useRegistry();

  return (
    <>
      <h1 className="visually-hidden">Today</h1>
      {widgets.length === 0 && <p>Your dashboard cards will appear here.</p>}
      <div className="card-area">
        <div className="card-grid">
          {widgets.map(({ id, size, component: Content }) => (
            <section className={size ? `slot slot--${size}` : 'slot'} key={id}>
              <Suspense fallback={<p>Loading…</p>}>
                <Content />
              </Suspense>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}

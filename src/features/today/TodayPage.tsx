import { useRegistry } from '@core/features/RegistryContext';

export function TodayPage() {
  const { widgets } = useRegistry();

  return (
    <>
      <h1>Today</h1>
      {widgets.length === 0 ? (
        <p>Your dashboard cards will appear here.</p>
      ) : (
        <div className="card-grid">
          {widgets.map(({ id, component: Card }) => (
            <section className="card" key={id}>
              <Card />
            </section>
          ))}
        </div>
      )}
    </>
  );
}

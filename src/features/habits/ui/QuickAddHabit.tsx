import { HabitForm } from './HabitForm';
import { useHabits } from './useHabits';

export default function QuickAddHabit({ onDone }: { onDone: () => void }) {
  const { status, add } = useHabits();
  if (status !== 'ready') return <p>Loading…</p>;

  return (
    <HabitForm
      submitLabel="Add habit"
      onSubmit={(details) => {
        add(details);
        onDone();
      }}
    />
  );
}

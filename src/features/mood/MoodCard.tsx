import { useMood } from '@core/mood/useMood';
import { LoadState } from '@shared/LoadState';
import { MoodPicker } from '@shared/MoodPicker';

export default function MoodCard() {
  const mood = useMood();

  if (mood.status !== 'ready') {
    return <LoadState what="Mood" failed={mood.status === 'failed'} onRetry={mood.retry} />;
  }

  return (
    <>
      <h2>How do you feel?</h2>
      <MoodPicker mood={mood.entry?.mood} energy={mood.entry?.energy} onChange={mood.update} />
    </>
  );
}

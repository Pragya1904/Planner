import { ACTIVITY } from '@core/activity/useRecordActivity';
import type { ActivityDay } from '@core/activity/activity';
import { useCollection } from '@core/data/DataContext';
import { useToday } from '@core/dates/useNow';
import { dayXp, levelOf, stageOf, totalXp } from './level';
import { Tree } from './Tree';
import { TrophyToast } from './TrophyToast';
import './gamification.css';

export default function ForestCard() {
  const { status, items, retry } = useCollection<ActivityDay>(ACTIVITY);
  const today = useToday();

  if (status === 'failed') {
    return (
      <p>
        Your forest could not be loaded. <button onClick={retry}>Try again</button>
      </p>
    );
  }
  if (status === 'loading') return <p>Loading your forest…</p>;

  const { level, into, needed } = levelOf(totalXp(items));
  const todayRecord = items.find((day) => day.id === today);

  return (
    <div className="forest">
      <TrophyToast />
      <h2>Forest</h2>
      <p className="muted">
        Level {level}, {stageOf(level)}
      </p>
      <Tree level={level} />
      <progress value={into} max={needed} aria-label="XP towards the next level" />
      <p className="forest__xp">
        <span>
          {into} of {needed} XP
        </span>
        <span>{todayRecord ? dayXp(todayRecord) : 0} earned today</span>
      </p>
    </div>
  );
}

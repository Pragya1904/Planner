import type { CSSProperties } from 'react';
import { ACTIVITY } from '@core/activity/useRecordActivity';
import type { ActivityDay } from '@core/activity/activity';
import { useCollection } from '@core/data/DataContext';
import { levelOf, totalXp } from './level';
import './gamification.css';

export default function SidebarLevel() {
  const { status, items } = useCollection<ActivityDay>(ACTIVITY);
  if (status !== 'ready') return null;
  const { level, into, needed } = levelOf(totalXp(items));
  const label = `Level ${level}, ${into} of ${needed} XP`;

  return (
    <div
      className="level-ring"
      role="img"
      aria-label={label}
      title={label}
      style={{ '--filled': `${(into / needed) * 360}deg` } as CSSProperties}
    >
      <span>{level}</span>
    </div>
  );
}

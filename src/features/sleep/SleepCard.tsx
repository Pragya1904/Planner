import { XP } from '@core/activity/activity';
import { useRecordActivity } from '@core/activity/useRecordActivity';
import { useCollection } from '@core/data/DataContext';
import { useDaily } from '@core/data/useDaily';
import { LoadState } from '@shared/LoadState';
import { MoonDial } from './MoonDial';
import {
  DEFAULT_TARGET,
  formatHours,
  lastWeek,
  MAX_HOURS,
  restMessage,
  roundHours,
  type SleepDay,
  type SleepSettings,
} from './sleep';
import './sleep.css';

export default function SleepCard() {
  const sleep = useDaily<SleepDay>('sleepDays');
  const settings = useCollection<SleepSettings>('sleepSettings');
  const ready = sleep.status === 'ready' && settings.status === 'ready';
  const hours = sleep.entry?.hours ?? 0;
  const target = settings.items[0]?.target ?? DEFAULT_TARGET;

  useRecordActivity(
    sleep.today,
    hours > 0 ? { set: { sleep: XP.sleep } } : { clear: ['sleep'] },
    [],
    ready,
  );

  if (!ready) {
    return (
      <LoadState
        what="Sleep"
        failed={sleep.status === 'failed' || settings.status === 'failed'}
        onRetry={() => {
          sleep.retry();
          settings.retry();
        }}
      />
    );
  }

  return (
    <div className="sleep">
      <h2>Sleep</h2>
      <p className="sleep__message">{restMessage(hours, target)}</p>
      <MoonDial hours={hours} onChange={(next) => sleep.update({ hours: roundHours(next) })} />
      <p className="sleep__hours">{formatHours(hours)}</p>
      <ul className="sleep__week" aria-label="Last 7 nights">
        {lastWeek(sleep.days, sleep.today).map((night) => (
          <li key={night.day} title={`${night.day}: ${formatHours(night.hours)}`}>
            <span style={{ height: `${(night.hours / MAX_HOURS) * 100}%` }} />
            <span className="visually-hidden">
              {night.day}: {formatHours(night.hours)}
            </span>
          </li>
        ))}
      </ul>
      <label className="sleep__target">
        Target hours
        <input
          type="number"
          min={1}
          max={MAX_HOURS}
          step={0.5}
          value={target}
          onChange={(e) =>
            settings.save({
              id: 'sleep',
              schemaVersion: 1,
              target: Math.max(1, roundHours(Number(e.target.value))),
            })
          }
        />
      </label>
    </div>
  );
}

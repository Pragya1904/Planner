import { useState } from 'react';
import { XP } from '@core/activity/activity';
import { useRecordActivity } from '@core/activity/useRecordActivity';
import { useDaily } from '@core/data/useDaily';
import { LoadState } from '@shared/LoadState';
import { breathPhase, formatClock, LENGTHS, secondsLeft, type BreathingDay } from './breathing';
import { useSession } from './useSession';
import './breathing.css';

export default function BreatheCard() {
  const breathing = useDaily<BreathingDay>('breathingDays');
  const [minutes, setMinutes] = useState(LENGTHS[0]!);
  const sessions = breathing.entry?.sessions ?? 0;
  const ready = breathing.status === 'ready';
  const { session, now, start, togglePause, stop } = useSession((done) =>
    breathing.update({
      sessions: sessions + 1,
      minutes: (breathing.entry?.minutes ?? 0) + done,
    }),
  );

  useRecordActivity(
    breathing.today,
    sessions > 0 ? { set: { breathing: XP.breathing } } : { clear: ['breathing'] },
    [],
    ready,
  );

  if (!ready) {
    return (
      <LoadState
        what="Breathing"
        failed={breathing.status === 'failed'}
        onRetry={breathing.retry}
      />
    );
  }

  const phase = session && !session.pausedAt ? breathPhase(session, now) : null;

  return (
    <div className="breathe">
      <h2>Breathe</h2>
      <div className={phase ? `breathe__circle breathe__circle--${phase}` : 'breathe__circle'}>
        <span aria-live="polite">
          {phase === 'in' && 'Breathe in'}
          {phase === 'out' && 'Breathe out'}
          {!phase && (session ? 'Paused' : 'Calm')}
        </span>
      </div>
      {session ? (
        <>
          <p className="breathe__clock" role="timer">
            {formatClock(secondsLeft(session, now))}
          </p>
          <div className="row row--centre">
            <button onClick={togglePause}>{session.pausedAt ? 'Resume' : 'Pause'}</button>
            <button onClick={stop}>Stop</button>
          </div>
        </>
      ) : (
        <>
          <fieldset className="breathe__lengths">
            <legend className="visually-hidden">Session length</legend>
            {LENGTHS.map((length) => (
              <button
                key={length}
                aria-pressed={minutes === length}
                onClick={() => setMinutes(length)}
              >
                {length} min
              </button>
            ))}
          </fieldset>
          <button className="primary" onClick={() => start(minutes)}>
            Begin
          </button>
        </>
      )}
      <p className="muted">
        {sessions === 0
          ? 'No session yet today'
          : `${breathing.entry!.minutes} min over ${sessions} today`}
      </p>
    </div>
  );
}

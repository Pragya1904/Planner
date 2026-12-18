import { Link } from 'react-router';
import { LoadState } from '@shared/LoadState';
import { formatSteps } from './health';
import { StepsInput } from './StepsInput';
import { useSteps } from './useSteps';
import './health.css';

export default function StepsCard() {
  const { ready, failed, retry, today, days, target, setSteps } = useSteps();
  if (!ready) return <LoadState what="Steps" failed={failed} onRetry={retry} />;

  const steps = days.find((day) => day.id === today)?.steps;

  return (
    <div className="steps">
      <div>
        <h2>
          <Link to="/health">Steps</Link>
        </h2>
        <p>
          {formatSteps(steps ?? 0)} of {formatSteps(target)}
          {(steps ?? 0) >= target && ' 🎉'}
        </p>
      </div>
      <StepsInput label="Steps today" value={steps} onSave={(next) => setSteps(today, next)} />
      <progress aria-label="Step target" value={Math.min(steps ?? 0, target)} max={target} />
    </div>
  );
}

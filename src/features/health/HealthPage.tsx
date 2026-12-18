import { LoadState } from '@shared/LoadState';
import { MealLog } from './MealLog';
import { StepsSection } from './StepsSection';
import { useSteps } from './useSteps';
import './health.css';

export default function HealthPage() {
  const steps = useSteps();

  return (
    <>
      <h1>Health and Nutrition</h1>
      <div className="health">
        {steps.ready ? (
          <StepsSection steps={steps} />
        ) : (
          <LoadState what="Steps" failed={steps.failed} onRetry={steps.retry} />
        )}
        <MealLog />
      </div>
    </>
  );
}

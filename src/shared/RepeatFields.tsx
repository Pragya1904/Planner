import { NumberInput } from './NumberInput';
import type { RepeatType, useRepeatDraft } from './useRepeatDraft';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const LABELS: Record<RepeatType, string> = {
  none: 'Does not repeat',
  daily: 'Every day',
  weekdays: 'On chosen weekdays',
  interval: 'Every few days, weeks or months',
  weekly: 'A number of times a week',
};

interface Props {
  draft: ReturnType<typeof useRepeatDraft>;
  options?: RepeatType[];
}

export function RepeatFields({
  draft,
  options = ['daily', 'weekdays', 'interval', 'weekly'],
}: Props) {
  return (
    <>
      <label>
        Repeat
        <select value={draft.type} onChange={(e) => draft.setType(e.target.value as RepeatType)}>
          {options.map((option) => (
            <option key={option} value={option}>
              {LABELS[option]}
            </option>
          ))}
        </select>
      </label>
      {draft.type === 'weekdays' && (
        <fieldset className="chips">
          <legend>Days</legend>
          {WEEKDAYS.map((name, index) => (
            <label key={name}>
              <input
                type="checkbox"
                checked={draft.days.includes(index)}
                onChange={() => draft.toggleDay(index)}
              />
              {name}
            </label>
          ))}
        </fieldset>
      )}
      {draft.type === 'interval' && (
        <div className="row">
          <label>
            Every
            <NumberInput value={draft.every} max={365} onChange={draft.setEvery} />
          </label>
          <label>
            Period
            <select
              value={draft.unit}
              onChange={(e) => draft.setUnit(e.target.value as typeof draft.unit)}
            >
              <option value="day">days</option>
              <option value="week">weeks</option>
              <option value="month">months</option>
            </select>
          </label>
        </div>
      )}
      {draft.type === 'weekly' && (
        <label>
          Times a week
          <NumberInput value={draft.times} max={7} onChange={draft.setTimes} />
        </label>
      )}
    </>
  );
}

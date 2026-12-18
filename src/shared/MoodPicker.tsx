import { MOODS } from './moods';
import './mood.css';

interface Props {
  mood: number | undefined;
  energy: number | undefined;
  onChange: (patch: { mood?: number; energy?: number }) => void;
}

export function MoodPicker({ mood, energy, onChange }: Props) {
  return (
    <>
      <fieldset className="faces">
        <legend className="visually-hidden">Mood</legend>
        {MOODS.map((option) => (
          <label key={option.value} title={option.label}>
            <input
              type="radio"
              name="mood"
              className="visually-hidden"
              checked={mood === option.value}
              onChange={() => onChange({ mood: option.value })}
            />
            <span aria-hidden="true">{option.face}</span>
            <span className="visually-hidden">{option.label}</span>
          </label>
        ))}
      </fieldset>
      <label className="energy">
        Energy
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={energy ?? 50}
          onChange={(e) => onChange({ energy: Number(e.target.value) })}
        />
        <output>{energy === undefined ? '–' : `${energy}%`}</output>
      </label>
    </>
  );
}

import type { Meal, MealAnswers } from './health';

const QUESTIONS: { key: keyof MealAnswers; legend: string; yes: string; no: string }[] = [
  { key: 'protein', legend: 'Protein?', yes: 'Yes', no: 'No' },
  { key: 'fibre', legend: 'Fibre?', yes: 'Yes', no: 'No' },
  { key: 'carbs', legend: 'Carbs?', yes: 'Yes', no: 'No' },
  { key: 'homeCooked', legend: 'Where from?', yes: 'Home cooked', no: 'Outside' },
];

export const summary = (meal: Meal): string =>
  [
    meal.protein && 'protein',
    meal.fibre && 'fibre',
    meal.carbs && 'carbs',
    meal.homeCooked ? 'home cooked' : 'outside',
  ]
    .filter(Boolean)
    .join(', ');

interface Props {
  answers: Partial<MealAnswers>;
  onChange: (answers: Partial<MealAnswers>) => void;
}

/** Every question has to be answered, so that "no" is never assumed. */
export function MealQuestions({ answers, onChange }: Props) {
  return (
    <div className="meals__questions">
      {QUESTIONS.map(({ key, legend, yes, no }) => (
        <fieldset key={key}>
          <legend>{legend}</legend>
          {[true, false].map((value) => (
            <label key={String(value)}>
              <input
                type="radio"
                name={key}
                required
                checked={answers[key] === value}
                onChange={() => onChange({ ...answers, [key]: value })}
              />
              {value ? yes : no}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}

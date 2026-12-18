import { useState } from 'react';
import { useCollection } from '@core/data/DataContext';
import { useNow, useToday } from '@core/dates/useNow';
import { LoadState } from '@shared/LoadState';
import {
  MAX_SCORED_MEALS,
  MEAL_TYPES,
  mealsOn,
  mealTypeAt,
  mealXp,
  scoredMeals,
  type Meal,
  type MealAnswers,
  type MealType,
} from './health';
import { MealQuestions, summary } from './MealQuestions';
import { useMealXp } from './useMealXp';

const clock = (date: Date) =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

export function MealLog() {
  const meals = useCollection<Meal>('meals');
  const xp = useMealXp();
  const [answers, setAnswers] = useState<Partial<MealAnswers>>({});
  const today = useToday();
  const now = useNow();
  const [day, setDay] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [type, setType] = useState<MealType | null>(null);
  const [note, setNote] = useState('');
  const shown = day ?? today;

  if (meals.status !== 'ready' || xp.status !== 'ready') {
    return (
      <LoadState
        what="Meals"
        failed={meals.status === 'failed' || xp.status === 'failed'}
        onRetry={() => {
          meals.retry();
          xp.retry();
        }}
      />
    );
  }

  const list = mealsOn(meals.items, shown);
  const scored = new Set(scoredMeals(meals.items, shown, xp.limit).map((meal) => meal.id));
  const at = time ?? clock(now);
  const kind = type ?? mealTypeAt(Number(at.slice(0, 2)));

  return (
    <section className="panel">
      <h2>Meals</h2>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!note.trim() || Object.keys(answers).length < 4) return;
          meals.save({
            id: crypto.randomUUID(),
            schemaVersion: 1,
            day: shown,
            time: at,
            meal: kind,
            note: note.trim(),
            ...answers,
          });
          xp.record(shown);
          setAnswers({});
          setNote('');
          setTime(null);
          setType(null);
        }}
      >
        <div className="row">
          <label>
            Date
            <input
              type="date"
              value={shown}
              max={today}
              onChange={(e) =>
                setDay(e.target.value && e.target.value < today ? e.target.value : null)
              }
            />
          </label>
          <label>
            Time
            <input type="time" value={at} onChange={(e) => setTime(e.target.value || null)} />
          </label>
          <label>
            Meal
            <select value={kind} onChange={(e) => setType(e.target.value as MealType)}>
              {MEAL_TYPES.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          What did you have?
          <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />
        </label>
        <MealQuestions answers={answers} onChange={setAnswers} />
        <button className="primary">Log meal</button>
      </form>
      <label className="meals__limit">
        Meals a day that earn XP
        <select value={xp.limit} onChange={(e) => xp.setLimit(Number(e.target.value), today)}>
          {Array.from({ length: MAX_SCORED_MEALS }, (_, index) => (
            <option key={index}>{index + 1}</option>
          ))}
        </select>
      </label>
      {list.length === 0 && <p>No meals logged for this day.</p>}
      <ul className="plain-list">
        {list.map((meal) => (
          <li key={meal.id}>
            <span>
              <strong>{meal.time}</strong> {meal.meal}: {meal.note}
              {meal.homeCooked !== undefined && (
                <small>
                  {summary(meal)} ·{' '}
                  {scored.has(meal.id)
                    ? `${mealXp(meal) > 0 ? '+' : ''}${mealXp(meal)} XP`
                    : 'no XP'}
                </small>
              )}
            </span>
            <button
              onClick={() => {
                meals.remove(meal.id);
                xp.record(meal.day);
              }}
            >
              ✕<span className="visually-hidden"> Delete {meal.note}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

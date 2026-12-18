import { addDays, type DayKey } from '@core/dates/day';
import type { Entity } from '@core/data/Repository';

export const DEFAULT_STEP_TARGET = 10_000;
export const MAX_STEPS = 200_000;
export const HISTORY_DAYS = 14;

export const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const;
export type MealType = (typeof MEAL_TYPES)[number];

/** Steps for one day; the id is the day. */
export interface StepDay extends Entity {
  steps: number;
}

export interface HealthSettings extends Entity {
  stepTarget?: number;
  mealLimit?: number;
}

export interface Meal extends Entity, Partial<MealAnswers> {
  day: DayKey;
  /** 24-hour HH:MM. */
  time: string;
  meal: MealType;
  note: string;
}

/** Missing on meals logged before these were asked. */
export interface MealAnswers {
  protein: boolean;
  fibre: boolean;
  carbs: boolean;
  homeCooked: boolean;
}

export const MAX_SCORED_MEALS = 3;
const MEAL_POINTS = 5;

export const clampMealLimit = (value: number): number =>
  Math.min(MAX_SCORED_MEALS, Math.max(1, Math.round(value) || MAX_SCORED_MEALS));

const isAnswered = (meal: Meal): boolean => meal.homeCooked !== undefined;

export function mealXp(meal: Meal): number {
  if (!isAnswered(meal)) return 0;
  const nutrients = [meal.protein, meal.fibre, meal.carbs].filter(Boolean).length;
  return (nutrients + (meal.homeCooked ? 1 : -1)) * MEAL_POINTS;
}

/** The meals of a day that count: the first answered ones by time, up to the limit. */
export const scoredMeals = (meals: Meal[], day: DayKey, limit: number): Meal[] =>
  mealsOn(meals, day).filter(isAnswered).slice(0, clampMealLimit(limit));

/** A whole number of steps within limits, or nothing if the text is not a number. */
export function parseSteps(text: string): number | undefined {
  const value = Number(text);
  if (text.trim() === '' || !Number.isFinite(value)) return undefined;
  return Math.min(MAX_STEPS, Math.max(0, Math.round(value)));
}

export const formatSteps = (steps: number): string => steps.toLocaleString('en-AU');

export const stepHistory = (days: StepDay[], today: DayKey) =>
  Array.from({ length: HISTORY_DAYS }, (_, index) => {
    const day = addDays(today, index - HISTORY_DAYS + 1);
    return { day, steps: days.find((item) => item.id === day)?.steps ?? 0 };
  });

export const mealsOn = (meals: Meal[], day: DayKey): Meal[] =>
  meals.filter((meal) => meal.day === day).sort((a, b) => a.time.localeCompare(b.time));

export function mealTypeAt(hour: number): MealType {
  if (hour >= 5 && hour < 11) return 'Breakfast';
  if (hour >= 11 && hour < 15) return 'Lunch';
  if (hour >= 17 && hour < 22) return 'Dinner';
  return 'Snack';
}

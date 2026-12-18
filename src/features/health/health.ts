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
  stepTarget: number;
}

export interface Meal extends Entity {
  day: DayKey;
  /** 24-hour HH:MM. */
  time: string;
  meal: MealType;
  note: string;
}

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

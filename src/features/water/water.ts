import type { Entity } from '@core/data/Repository';

export const DEFAULT_TARGET = 8;
export const MAX_GLASSES = 30;

/** One document per day; its id is the day. */
export interface WaterDay extends Entity {
  glasses: number;
}

export interface WaterSettings extends Entity {
  target: number;
}

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(value) || min));

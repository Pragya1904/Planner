import { describe, expect, it } from 'vitest';
import { levelOf, stageOf, totalXp } from './level';
import { dayXp } from './level';

describe('levels', () => {
  it.each([
    [0, 1, 0],
    [49, 1, 49],
    [50, 2, 0],
    [124, 2, 74],
    [125, 3, 0],
  ])('%i XP is level %i with %i towards the next', (total, level, into) => {
    expect(levelOf(total)).toMatchObject({ level, into });
  });

  it('adds up every source on every day', () => {
    const day = { id: 'a', schemaVersion: 1, entries: { water: 10, bonus: 20 } };
    expect(totalXp([day, day])).toBe(60);
  });

  it('names the stage of the tree', () => {
    expect([1, 3, 5, 8, 12, 40].map(stageOf)).toEqual([
      'Seedling',
      'Sapling',
      'Young tree',
      'Blossom tree',
      'Wildwood',
      'Wildwood',
    ]);
  });
});

describe('a day with outside food', () => {
  const day = (entries: Record<string, number>) => ({ id: 'd', schemaVersion: 1, entries });

  it('loses XP but never counts below zero', () => {
    expect(dayXp(day({ water: 10, meals: -5 }))).toBe(5);
    expect(dayXp(day({ meals: -15 }))).toBe(0);
    expect(totalXp([day({ water: 10 }), day({ meals: -15 })])).toBe(10);
  });
});

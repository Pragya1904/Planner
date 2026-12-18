import { describe, expect, it } from 'vitest';
import { levelOf, stageOf, totalXp } from './level';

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

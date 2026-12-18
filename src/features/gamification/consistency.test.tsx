import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithData } from '../../test-utils';
import { grid, levelFor } from './consistency';
import ConsistencyCard from './ConsistencyCard';

const record = (done: number, due: number) => ({
  id: '2027-01-01',
  schemaVersion: 1,
  entries: {},
  habits: { done, due },
});

describe('consistency grid', () => {
  it.each([
    [0, 4, 0],
    [1, 8, 1],
    [2, 4, 2],
    [3, 4, 3],
    [4, 4, 4],
    [0, 0, 0],
  ])('%i of %i habits is shade %i', (done, due, level) => {
    expect(levelFor(record(done, due))).toBe(level);
  });

  it('runs across a year end and stops at today', () => {
    const columns = grid([record(1, 1)], '2027-01-01', 2);
    expect(columns[0]?.[0]?.day).toBe('2026-12-21');
    expect(columns[1]?.map((cell) => cell.day)).toContain('2027-01-01');
    expect(columns[1]).toHaveLength(5);
    expect(columns[1]?.at(-1)?.level).toBe(4);
  });

  it('includes a leap day', () => {
    const days = grid([], '2028-03-01', 2)
      .flat()
      .map((cell) => cell.day);
    expect(days).toContain('2028-02-29');
  });

  it('starts empty', async () => {
    renderWithData(<ConsistencyCard />);
    expect(await screen.findByText('0 active days')).toBeDefined();
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Entry, Habit } from '../domain/habit';
import { habit } from '../domain/testHabit';
import { HabitTile } from './HabitTile';

function renderTile(shown: Habit, entry?: Entry) {
  const onLog = vi.fn();
  const { container } = render(
    <HabitTile
      habit={shown}
      entry={entry}
      note=""
      streak={{ length: 0, unit: 'day' }}
      onLog={onLog}
      onEdit={() => {}}
    />,
  );
  const progress = () => container.querySelector('.ring')?.getAttribute('data-progress');
  return { onLog, progress };
}

const pages = habit(undefined, undefined, { kind: 'count', target: 20, unit: 'pages' });
const tile = () => screen.getByRole('checkbox', { name: 'Read done' });

describe('HabitTile', () => {
  it('marks and unmarks from a click anywhere on the tile', () => {
    const open = renderTile(habit());
    fireEvent.click(tile());
    expect(open.onLog).toHaveBeenCalledWith(1);
  });

  it('unmarks a finished habit', () => {
    const done = renderTile(habit(), { amount: 1, done: true });
    fireEvent.click(tile());
    expect(done.onLog).toHaveBeenCalledWith(0);
  });

  it('shows partial progress on the ring', () => {
    expect(renderTile(pages, { amount: 5, done: false }).progress()).toBe('25');
  });

  it('fills the ring when complete', () => {
    expect(renderTile(pages, { amount: 25, done: true }).progress()).toBe('100');
  });

  it('does not toggle when the add button is used', () => {
    const { onLog } = renderTile(pages, { amount: 5, done: false });
    fireEvent.click(screen.getByRole('button', { name: 'Add one to Read' }));
    expect(onLog.mock.calls).toEqual([[6]]);
  });
});

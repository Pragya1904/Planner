import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Entry } from '../domain/habit';
import { habit } from '../domain/testHabit';
import { HabitTile } from './HabitTile';

const deepWork = habit(undefined, undefined, { kind: 'minutes', target: 2, unit: 'min' });

function Tile() {
  const [entry, setEntry] = useState<Entry>({ amount: 0, done: false });
  return (
    <HabitTile
      habit={deepWork}
      entry={entry}
      note=""
      streak={{ length: 0, unit: 'day' }}
      onLog={(amount) => setEntry({ amount, done: amount >= deepWork.target })}
      onEdit={() => {}}
    />
  );
}

const amount = () => (screen.getByLabelText('Read amount') as HTMLInputElement).value;
const wait = (seconds: number) => act(() => void vi.advanceTimersByTime(seconds * 1000));
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 19, 10, 0));
});
afterEach(() => vi.useRealTimers());

it('adds whole minutes while running and stops when paused', () => {
  render(<Tile />);
  press('Start timer for Read');

  wait(59);
  expect(amount()).toBe('0');
  wait(61);
  expect(amount()).toBe('2');
  expect(screen.getByRole('checkbox', { name: 'Read done' })).toHaveProperty('checked', true);

  press('Pause timer for Read');
  wait(120);
  expect(amount()).toBe('2');
});

it('carries on after the page is reopened the same day, but not the next day', () => {
  const first = render(<Tile />);
  press('Start timer for Read');
  first.unmount();
  vi.setSystemTime(new Date(2026, 11, 19, 10, 5));
  const second = render(<Tile />);
  expect(amount()).toBe('5');
  second.unmount();

  vi.setSystemTime(new Date(2026, 11, 20, 9, 0));
  render(<Tile />);
  expect(amount()).toBe('0');
  expect(screen.getByRole('button', { name: 'Start timer for Read' })).toBeDefined();
});

it('stops when an amount is typed in', () => {
  render(<Tile />);
  press('Start timer for Read');

  fireEvent.change(screen.getByLabelText('Read amount'), { target: { value: '1' } });
  wait(180);

  expect(amount()).toBe('1');
});

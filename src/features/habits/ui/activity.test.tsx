import { fireEvent, screen, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderWithData } from '../../../test-utils';
import { emptyDay } from '../services/habitService';
import { historyChanges } from '../services/activity';
import { habit } from '../domain/testHabit';
import HabitsCard from './HabitsCard';

const click = async (name: string) => fireEvent.click(await screen.findByRole('button', { name }));

it('records XP when ticked and takes it back when unticked', async () => {
  const stored = renderWithData(<HabitsCard />);
  await click('Add habit');
  fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Gym' } });
  fireEvent.click(screen.getAllByRole('button', { name: 'Add habit' }).at(-1)!);
  const box = screen.getByRole('checkbox', { name: /Gym/ });
  const xp = async () =>
    ((await stored('activity')) as unknown as { entries: Record<string, number> }[])
      .flatMap((day) => Object.values(day.entries))
      .reduce((sum, value) => sum + value, 0);

  fireEvent.click(box);
  await waitFor(async () => expect(await xp()).toBe(30));
  fireEvent.click(box);
  await waitFor(async () => expect(await xp()).toBe(0));
});

it('counts days logged earlier, with the bonus only when everything due was done', () => {
  const read = habit();
  const gym = { ...habit(), id: 'h2' };
  const full = { ...emptyDay('2026-12-15'), entries: { h1: { amount: 1, done: true } } };

  expect(historyChanges([read], [full], '2026-12-19')[0]?.[1].set).toEqual({
    'habit:h1': 10,
    bonus: 20,
  });
  expect(historyChanges([read, gym], [full], '2026-12-19')[0]?.[1]).toEqual({
    set: { 'habit:h1': 10 },
    habits: { done: 1, due: 2 },
  });
});

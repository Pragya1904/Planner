import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { addDays, toDayKey } from '@core/dates/day';
import { renderWithData } from '../../test-utils';
import {
  clampMealLimit,
  mealsOn,
  mealTypeAt,
  mealXp,
  parseSteps,
  scoredMeals,
  stepHistory,
  type Meal,
} from './health';
import HealthPage from './HealthPage';
import StepsCard from './StepsCard';

const answer = (protein: boolean, fibre: boolean, carbs: boolean, home: boolean) => {
  const pick = (group: string, name: string) =>
    fireEvent.click(within(screen.getByRole('group', { name: group })).getByLabelText(name));
  pick('Protein?', protein ? 'Yes' : 'No');
  pick('Fibre?', fibre ? 'Yes' : 'No');
  pick('Carbs?', carbs ? 'Yes' : 'No');
  pick('Where from?', home ? 'Home cooked' : 'Outside');
};

function log(time: string, note: string, answers: [boolean, boolean, boolean, boolean]) {
  fireEvent.change(screen.getByLabelText('Time'), { target: { value: time } });
  fireEvent.change(screen.getByLabelText('What did you have?'), { target: { value: note } });
  answer(...answers);
  fireEvent.click(screen.getByRole('button', { name: 'Log meal' }));
}

const card = (
  <MemoryRouter>
    <StepsCard />
  </MemoryRouter>
);

describe('health', () => {
  it('accepts whole step counts within limits', () => {
    expect(['', 'abc', '-5', '12.6', '999999'].map(parseSteps)).toEqual([
      undefined,
      undefined,
      0,
      13,
      200_000,
    ]);
  });

  it('keeps history in order across month and year ends', () => {
    const history = stepHistory([{ id: '2026-12-31', schemaVersion: 1, steps: 9 }], '2027-01-03');
    expect(history).toHaveLength(14);
    expect(history[0]!.day).toBe('2026-12-21');
    expect(history[10]).toEqual({ day: '2026-12-31', steps: 9 });
    expect(stepHistory([], '2028-03-01').at(-2)!.day).toBe('2028-02-29');
  });

  it('orders a day of meals and suggests the meal from the hour', () => {
    const meal = (day: string, time: string) => ({ day, time }) as Meal;
    const meals = [meal('d', '19:00'), meal('other', '08:00'), meal('d', '07:30')];
    expect(mealsOn(meals, 'd').map((m) => m.time)).toEqual(['07:30', '19:00']);
    expect([8, 12, 16, 19, 23].map(mealTypeAt)).toEqual([
      'Breakfast',
      'Lunch',
      'Snack',
      'Dinner',
      'Snack',
    ]);
  });

  it('earns XP when the target is met and takes it back after a correction', async () => {
    const stored = renderWithData(card);
    const input = await screen.findByLabelText('Steps today');
    const enter = (value: string) => {
      fireEvent.change(input, { target: { value } });
      fireEvent.blur(input);
    };

    enter('10000');
    expect(screen.getByText(/10,000 of 10,000/)).toBeDefined();
    await waitFor(async () =>
      expect(await stored('activity')).toMatchObject([{ entries: { steps: 10 } }]),
    );

    enter('');
    expect(await stored('stepDays')).toMatchObject([{ steps: 10_000 }]);
    enter('9999');
    await waitFor(async () => expect((await stored('activity'))[0]).toMatchObject({ entries: {} }));
  });

  it('corrects an earlier day and changes the target', async () => {
    const stored = renderWithData(<HealthPage />);
    const yesterday = addDays(toDayKey(new Date()), -1);

    fireEvent.change(await screen.findByLabelText('Daily target'), { target: { value: '5000' } });
    fireEvent.change(screen.getByLabelText('Day'), { target: { value: yesterday } });
    const input = screen.getByLabelText('Steps on that day');
    fireEvent.change(input, { target: { value: '6000' } });
    fireEvent.blur(input);

    expect(await stored('stepDays')).toMatchObject([{ id: yesterday, steps: 6000 }]);
    await waitFor(async () =>
      expect(await stored('activity')).toContainEqual(
        expect.objectContaining({ id: yesterday, entries: { steps: 10 } }),
      ),
    );
  });

  it('logs and deletes a meal, ignoring an empty note', async () => {
    const stored = renderWithData(<HealthPage />);
    const note = await screen.findByLabelText('What did you have?');

    fireEvent.click(screen.getByRole('button', { name: 'Log meal' }));
    expect(await stored('meals')).toEqual([]);
    fireEvent.change(screen.getByLabelText('Time'), { target: { value: '12:30' } });
    fireEvent.change(note, { target: { value: ' Dal and rice ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log meal' }));
    expect(await stored('meals')).toEqual([]);
    answer(true, true, true, true);
    fireEvent.click(screen.getByRole('button', { name: 'Log meal' }));

    expect(await stored('meals')).toMatchObject([
      { time: '12:30', meal: 'Lunch', note: 'Dal and rice' },
    ]);
    fireEvent.click(screen.getByRole('button', { name: /Delete Dal and rice/ }));
    expect(screen.getByText('No meals logged for this day.')).toBeDefined();
  });

  it('scores every combination of answers', () => {
    const flags = [true, false];
    for (const protein of flags)
      for (const fibre of flags)
        for (const carbs of flags)
          for (const homeCooked of flags) {
            const yes = [protein, fibre, carbs].filter(Boolean).length;
            expect(mealXp({ protein, fibre, carbs, homeCooked } as Meal)).toBe(
              yes * 5 + (homeCooked ? 5 : -5),
            );
          }
    expect(mealXp({} as Meal)).toBe(0);
  });

  it('counts at most three answered meals, the earliest first', () => {
    const meal = (time: string, homeCooked?: boolean) => ({ day: 'd', time, homeCooked }) as Meal;
    const meals = [meal('20:00', true), meal('07:00'), meal('08:00', true), meal('12:00', false)];
    meals.push(meal('15:00', true));

    expect(scoredMeals(meals, 'd', 9).map((m) => m.time)).toEqual(['08:00', '12:00', '15:00']);
    expect(scoredMeals(meals, 'd', 1).map((m) => m.time)).toEqual(['08:00']);
    expect([0, 1, 2.4, 7, Number.NaN].map(clampMealLimit)).toEqual([3, 1, 2, 3, 3]);
  });

  it('moves XP as meals are added and removed, and follows the chosen limit', async () => {
    const stored = renderWithData(<HealthPage />);
    await screen.findByLabelText('What did you have?');
    const earned = async (entries: Record<string, number>) =>
      waitFor(async () => expect((await stored('activity'))[0]).toMatchObject({ entries }));

    log('08:00', 'Eggs', [true, true, true, true]);
    log('13:00', 'Chips', [false, false, false, false]);
    await earned({ meals: 15 });
    expect(screen.getByText(/outside · -5 XP/)).toBeDefined();

    fireEvent.change(screen.getByLabelText('Meals a day that earn XP'), { target: { value: '1' } });
    await earned({ meals: 20 });
    expect(screen.getByText(/outside · no XP/)).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /Delete Eggs/ }));
    await earned({ meals: -5 });
    fireEvent.click(screen.getByRole('button', { name: /Delete Chips/ }));
    await waitFor(async () => expect((await stored('activity'))[0]).toMatchObject({ entries: {} }));
    expect(await stored('healthSettings')).toMatchObject([{ mealLimit: 1 }]);
  });

  it('updates the XP of an earlier date when a meal is logged late', async () => {
    const stored = renderWithData(<HealthPage />);
    await screen.findByLabelText('What did you have?');
    const yesterday = addDays(toDayKey(new Date()), -1);

    fireEvent.change(screen.getByLabelText('Date'), { target: { value: yesterday } });
    log('19:00', 'Soup', [true, false, false, true]);

    await waitFor(async () =>
      expect(await stored('activity')).toContainEqual(
        expect.objectContaining({ id: yesterday, entries: { meals: 10 } }),
      ),
    );
  });
});

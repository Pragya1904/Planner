import { fireEvent, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { addDays, toDayKey } from '@core/dates/day';
import { renderWithData } from '../../test-utils';
import { mealsOn, mealTypeAt, parseSteps, stepHistory, type Meal } from './health';
import HealthPage from './HealthPage';
import StepsCard from './StepsCard';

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

    expect(await stored('meals')).toMatchObject([
      { time: '12:30', meal: 'Lunch', note: 'Dal and rice' },
    ]);
    fireEvent.click(screen.getByRole('button', { name: /Delete Dal and rice/ }));
    expect(screen.getByText('No meals logged for this day.')).toBeDefined();
  });
});

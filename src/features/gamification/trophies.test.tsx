import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useRecordActivity } from '@core/activity/useRecordActivity';
import { renderWithData } from '../../test-utils';
import { newlyEarned, statsOf, TROPHIES } from './trophies';
import TrophiesPage from './TrophiesPage';
import { TrophyToast } from './TrophyToast';

const day = (id: string, entries: Record<string, number>, streak?: number) => ({
  id,
  schemaVersion: 1,
  entries,
  streak,
});

function Ticked() {
  useRecordActivity('2026-12-19', { set: { 'habit:a': 10 } }, [], true);
  return null;
}

describe('trophies', () => {
  it('counts what the activity record shows', () => {
    const days = [day('a', { 'habit:x': 10, bonus: 20 }, 7), day('b', { water: 10, 'todo:1': 5 })];
    expect(statsOf(days)).toMatchObject({
      habitsDone: 1,
      perfectDays: 1,
      waterDays: 1,
      todosDone: 1,
      bestStreak: 7,
    });
  });

  it('offers each trophy only until it is unlocked', () => {
    const days = [day('a', { 'habit:x': 10 })];
    expect(newlyEarned(days, []).map((t) => t.id)).toEqual(['first-habit']);
    expect(newlyEarned(days, [{ id: 'first-habit', schemaVersion: 1, unlockedOn: 'a' }])).toEqual(
      [],
    );
  });

  it('has unique ids', () => {
    expect(new Set(TROPHIES.map((t) => t.id)).size).toBe(TROPHIES.length);
  });

  it('announces and stores a new trophy once', async () => {
    const stored = renderWithData(
      <>
        <Ticked />
        <TrophyToast />
        <TrophiesPage />
      </>,
    );

    expect(await screen.findByText('Trophy unlocked: First bloom')).toBeDefined();
    expect(screen.getByText('1 of 10 unlocked')).toBeDefined();
    await waitFor(async () => expect(await stored('trophies')).toHaveLength(1));

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('status')).toBeNull();
  });
});

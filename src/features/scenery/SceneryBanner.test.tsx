import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { UserContext } from '@core/auth/UserContext';
import { publishProgress } from '@core/progress/progressStore';
import SceneryBanner from './SceneryBanner';
import { periodOf } from './timeOfDay';

describe('scenery', () => {
  it.each([
    [4, 'night'],
    [5, 'morning'],
    [12, 'afternoon'],
    [17, 'evening'],
    [20, 'night'],
  ])('at %i:00 shows the %s scene', (hour, period) => {
    expect(periodOf(hour)).toBe(period);
  });

  it('grows a flower per habit and celebrates when all are done', () => {
    render(
      <UserContext value={{ id: 'u', name: 'Sam Lee' }}>
        <SceneryBanner />
      </UserContext>,
    );
    expect(screen.getByText(/Good \w+, Sam$/)).toBeDefined();
    const read = { id: '1', label: 'Read', colour: 'sky', done: false };

    act(() => publishProgress([read]));
    expect(screen.getByRole('img', { name: 'Read: bud' })).toBeDefined();
    expect(screen.queryByRole('status')).toBeNull();

    act(() => publishProgress([{ ...read, done: true }]));
    expect(screen.getByRole('img', { name: 'Read: in bloom' })).toBeDefined();
    expect(screen.getByRole('status').textContent).toContain('Every habit done');
  });
});

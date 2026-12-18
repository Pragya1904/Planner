import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithData } from '../../test-utils';
import { hoursFromPoint, lastWeek, restMessage, roundHours } from './sleep';
import SleepCard from './SleepCard';

describe('sleep', () => {
  afterEach(() => vi.useRealTimers());

  it('turns the moon position into hours', () => {
    expect(hoursFromPoint(-90, 0)).toBe(0);
    expect(hoursFromPoint(0, -90)).toBe(6);
    expect(hoursFromPoint(90, 0)).toBe(12);
    // Dragging below the arc stays at the nearer end.
    expect(hoursFromPoint(90, 40)).toBe(12);
  });

  it('keeps to half hours within limits', () => {
    expect([7.24, 7.26, -3, 40, Number.NaN].map(roundHours)).toEqual([7, 7.5, 0, 12, 0]);
  });

  it('describes the night against the target', () => {
    expect(restMessage(8, 8)).toBe('Well rested');
    expect(restMessage(6.5, 8)).toBe('1h 30m short of 8h');
    expect(restMessage(0, 8)).toBe('Drag the moon');
  });

  it('shows the last seven nights across a year end', () => {
    const week = lastWeek([{ id: '2026-12-31', schemaVersion: 1, hours: 7 }], '2027-01-02');
    expect(week.map((n) => n.day).at(0)).toBe('2026-12-27');
    expect(week[4]).toEqual({ day: '2026-12-31', hours: 7 });
  });

  it('logs hours from the slider and earns XP once', async () => {
    const stored = renderWithData(<SleepCard />);
    const slider = await screen.findByLabelText('Hours slept');

    fireEvent.change(slider, { target: { value: '7' } });
    fireEvent.change(slider, { target: { value: '8' } });
    fireEvent.change(screen.getByLabelText('Target hours'), { target: { value: '9' } });

    expect(screen.getByText('1h short of 9h')).toBeDefined();
    expect(await stored('sleepDays')).toMatchObject([{ hours: 8 }]);
    await waitFor(async () =>
      expect(await stored('activity')).toMatchObject([{ entries: { sleep: 5 } }]),
    );
  });

  it('starts a new night at midnight and keeps the earlier one', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 50));
    const stored = renderWithData(<SleepCard />);
    const slider = await screen.findByLabelText('Hours slept');
    fireEvent.change(slider, { target: { value: '7' } });

    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(screen.getByText('Drag the moon')).toBeDefined();
    fireEvent.change(slider, { target: { value: '8' } });

    expect(await stored('sleepDays')).toMatchObject([
      { id: '2026-12-31', hours: 7 },
      { id: '2027-01-01', hours: 8 },
    ]);
  });
});

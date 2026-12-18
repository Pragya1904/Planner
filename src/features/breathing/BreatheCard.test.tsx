import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithData } from '../../test-utils';
import BreatheCard from './BreatheCard';
import { breathPhase, formatClock, secondsLeft } from './breathing';

const session = { minutes: 1, startedAt: 1_000 };

describe('breathing', () => {
  afterEach(() => vi.useRealTimers());

  it('counts down and alternates breaths every four seconds', () => {
    expect(secondsLeft(session, 1_000)).toBe(60);
    expect(secondsLeft(session, 999_000)).toBe(0);
    expect([1_000, 4_999, 5_000, 9_000].map((now) => breathPhase(session, now))).toEqual([
      'in',
      'in',
      'out',
      'in',
    ]);
    expect(formatClock(65)).toBe('1:05');
  });

  async function begin() {
    const stored = renderWithData(<BreatheCard />);
    await screen.findByRole('button', { name: 'Begin' });
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: '3 min' }));
    fireEvent.click(screen.getByRole('button', { name: 'Begin' }));
    return stored;
  }

  const wait = (seconds: number) => act(() => vi.advanceTimersByTimeAsync(seconds * 1000));

  it('records a session only when it is finished', async () => {
    const stored = await begin();

    await wait(179);
    expect(screen.getByRole('timer').textContent).toBe('0:01');
    expect(await stored('breathingDays')).toEqual([]);
    await wait(1);

    expect(screen.getByText('3 min over 1 today')).toBeDefined();
    expect(await stored('breathingDays')).toMatchObject([{ sessions: 1, minutes: 3 }]);
    expect(await stored('activity')).toMatchObject([{ entries: { breathing: 5 } }]);
  });

  it('does not count paused time', async () => {
    await begin();

    await wait(30);
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    await wait(600);
    expect(screen.getByRole('timer').textContent).toBe('2:30');
    fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
    await wait(10);

    expect(screen.getByRole('timer').textContent).toBe('2:20');
  });

  it('forgets a session that is stopped', async () => {
    const stored = await begin();

    await wait(30);
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    await wait(300);

    expect(screen.getByText('No session yet today')).toBeDefined();
    expect(await stored('breathingDays')).toEqual([]);
  });
});

import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FeedContext, FeedFailure, type FetchFeed } from '@core/calendar/feed';
import { RegistryContext } from '@core/features/RegistryContext';
import { createRegistry } from '@core/features/registry';
import { renderWithData } from '../../../test-utils';
import CalendarPage from '../CalendarPage';
import { calendarFeature } from '../index';
import { feedStore, STALE_AFTER } from './feedStore';

const ics = (title: string) =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'X-WR-CALNAME:Work',
    'BEGIN:VEVENT',
    'UID:1',
    `SUMMARY:${title}`,
    'DTSTART:20261219T140000',
    'DTEND:20261219T150000',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

describe('calendar subscriptions', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 11, 19, 9, 0));
    localStorage.clear();
    feedStore.clear();
  });
  afterEach(() => vi.useRealTimers());

  const open = async (fetchFeed: FetchFeed | null) => {
    const stored = renderWithData(
      <FeedContext value={fetchFeed}>
        <RegistryContext value={createRegistry([calendarFeature])}>
          <CalendarPage />
        </RegistryContext>
      </FeedContext>,
    );
    await screen.findByTestId('column-2026-12-19');
    fireEvent.click(screen.getByRole('button', { name: 'Calendars' }));
    await screen.findByRole('dialog');
    return stored;
  };

  const check = (url: string) => {
    fireEvent.change(screen.getByLabelText('Calendar link (iCal or .ics)'), {
      target: { value: url },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Check link' }));
  };

  const add = async (url = 'webcal://example.com/work.ics') => {
    check(url);
    fireEvent.click(await screen.findByRole('button', { name: 'Add calendar' }));
  };

  it('previews a link, adds it, and can hide and remove it', async () => {
    const fetchFeed = vi.fn(async () => ics('Planning'));
    const stored = await open(fetchFeed);

    check('webcal://example.com/work.ics');
    expect((await screen.findByRole('status')).textContent).toBe('Found 1 event.');
    expect(screen.getByLabelText('Name')).toHaveProperty('value', 'Work');
    fireEvent.click(screen.getByRole('button', { name: 'Add calendar' }));

    expect(await screen.findByTitle('Planning (Work)')).toBeDefined();
    expect(await stored('calendarSubscriptions')).toMatchObject([
      { name: 'Work', url: 'https://example.com/work.ics' },
    ]);

    fireEvent.click(screen.getByRole('checkbox', { name: 'Show Work' }));
    expect(screen.queryByTitle('Planning (Work)')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Show Work' }));
    expect(screen.getByTitle('Planning (Work)')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.queryByTitle('Planning (Work)')).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it('explains bad links and does not add them', async () => {
    let answer: FetchFeed = async () => '<html>Sign in</html>';
    const stored = await open((url) => answer(url));
    const alert = async () => (await screen.findByRole('alert')).textContent;

    check('http://example.com/a.ics');
    expect(await alert()).toBe('That is not a public https calendar link.');
    check('https://example.com/a.ics');
    await vi.waitFor(async () => expect(await alert()).toContain('not a calendar file'));
    answer = async () => Promise.reject(new FeedFailure('unreachable'));
    check('https://example.com/b.ics');
    await vi.waitFor(async () => expect(await alert()).toContain('could not be reached'));

    expect(await stored('calendarSubscriptions')).toEqual([]);
  });

  it('refreshes a stale copy and keeps the old events if that fails', async () => {
    let title = 'Old';
    let broken = false;
    const fetchFeed = vi.fn(async () => {
      if (broken) throw new FeedFailure('unreachable');
      return ics(title);
    });
    await open(fetchFeed);
    await add();
    await screen.findByTitle('Old (Work)');
    const calls = fetchFeed.mock.calls.length;

    title = 'New';
    await act(() => vi.advanceTimersByTimeAsync(STALE_AFTER / 2));
    expect(fetchFeed).toHaveBeenCalledTimes(calls);
    await act(() => vi.advanceTimersByTimeAsync(STALE_AFTER));
    expect(screen.getByTitle('New (Work)')).toBeDefined();

    broken = true;
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    await vi.waitFor(() => screen.getByText(/Could not update Work/));
    expect(screen.getByTitle('New (Work)')).toBeDefined();
  });

  it('allows ten calendars and no more', async () => {
    await open(async () => ics('Planning'));

    for (let index = 0; index < 10; index += 1) await add(`https://example.com/${index}.ics`);

    expect(
      within(screen.getByRole('dialog')).getAllByRole('button', { name: 'Remove' }),
    ).toHaveLength(10);
    expect(screen.queryByLabelText('Calendar link (iCal or .ics)')).toBeNull();
    expect(screen.getByText(/the most allowed/)).toBeDefined();
  });

  it('says when sync is not set up', async () => {
    await open(null);
    expect(screen.getByText(/not been set up/)).toBeDefined();
  });
});

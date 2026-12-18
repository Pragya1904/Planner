import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithData } from '../../test-utils';
import { monthCells, nextMonth, previousMonth, toDraft } from './journal';
import JournalPage from './JournalPage';

describe('journal', () => {
  it('lays months out from Monday, across leap years and year ends', () => {
    // 1 February 2028 is a Tuesday, in a leap year.
    const february = monthCells('2028-02-01');
    expect(february.slice(0, 2)).toEqual([null, '2028-02-01']);
    expect(february.at(-1)).toBe('2028-02-29');
    expect(previousMonth('2027-01-01')).toBe('2026-12-01');
    expect(nextMonth('2026-12-01')).toBe('2027-01-01');
  });

  it('always offers three good things', () => {
    expect(toDraft(undefined).good).toEqual(['', '', '']);
    expect(toDraft({ id: 'd', schemaVersion: 1, good: ['a'], text: '' }).good).toEqual([
      'a',
      '',
      '',
    ]);
  });

  it('saves on leaving a field, earns XP, and takes it back when emptied', async () => {
    const stored = renderWithData(<JournalPage />);
    const first = await screen.findByLabelText('Good thing 1');

    fireEvent.change(first, { target: { value: 'Sunny walk' } });
    expect(await stored('journalDays')).toEqual([]);
    fireEvent.blur(first);
    expect(await stored('journalDays')).toMatchObject([{ good: ['Sunny walk', '', ''] }]);
    expect(screen.getByText('Saved')).toBeDefined();
    await waitFor(async () =>
      expect(await stored('activity')).toMatchObject([{ entries: { journal: 10 } }]),
    );

    fireEvent.change(first, { target: { value: '  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(async () => expect((await stored('activity'))[0]).toMatchObject({ entries: {} }));
  });

  it('shows the check-in on the mood calendar', async () => {
    renderWithData(<JournalPage />);

    fireEvent.click(await screen.findByRole('radio', { name: 'Good' }));

    expect(screen.getByTitle(/: Good$/)).toBeDefined();
  });
});

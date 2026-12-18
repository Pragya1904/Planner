import { fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RegistryContext } from '@core/features/RegistryContext';
import { createRegistry } from '@core/features/registry';
import { renderWithData } from '../../test-utils';
import CalendarPage from './CalendarPage';
import { calendarFeature } from './index';
import { hourRange, place, type TimedItem } from './layout';

const item = (id: string, start: string, end?: string): TimedItem => ({
  id,
  sourceId: id,
  day: '2026-12-19',
  kind: 'event',
  title: id,
  colour: 'sky',
  start,
  end,
});

describe('layout', () => {
  it('puts overlapping items side by side and reuses a column that has finished', () => {
    const placed = place([
      item('a', '09:00', '11:00'),
      item('b', '09:30', '10:00'),
      item('c', '10:00', '10:30'),
      item('d', '11:00', '12:00'),
    ]);
    expect(placed.map((p) => [p.item.id, p.column, p.columns])).toEqual([
      ['a', 0, 2],
      ['b', 1, 2],
      ['c', 1, 2],
      ['d', 0, 1],
    ]);
  });

  it('gives short items room, and stretches the day for early and late ones', () => {
    expect(place([item('a', '09:00', '09:05')])[0]!.to).toBe(9 * 60 + 30);
    expect(hourRange([])).toEqual([6, 23]);
    expect(hourRange([item('a', '04:30', '05:00'), item('b', '23:30', '23:59')])).toEqual([4, 24]);
  });
});

describe('calendar page', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 11, 30, 10, 0));
  });
  afterEach(() => vi.useRealTimers());

  const open = async () => {
    const stored = renderWithData(
      <RegistryContext value={createRegistry([calendarFeature])}>
        <CalendarPage />
      </RegistryContext>,
    );
    await screen.findByTestId('column-2026-12-30');
    return stored;
  };

  it('shows Monday to Sunday across a year end and moves between weeks', async () => {
    await open();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('28 Dec – 3 Jan');
    fireEvent.click(screen.getByRole('button', { name: 'Next week' }));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('4 Jan – 10 Jan');
    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(screen.getByTitle('Now 10:00')).toBeDefined();
  });

  it('adds from a slot, edits the series and deletes it', async () => {
    const stored = await open();

    fireEvent.click(screen.getByTestId('column-2026-12-29'), { clientY: 48 * 3 + 30 });
    expect(screen.getByLabelText('Starts')).toHaveProperty('value', '09:30');
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Yoga' } });
    fireEvent.change(screen.getByLabelText('Repeat'), { target: { value: 'daily' } });
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add event' }));

    // From Tuesday to Sunday.
    expect(screen.getAllByRole('button', { name: /Yoga/ })).toHaveLength(6);
    fireEvent.click(screen.getAllByRole('button', { name: /Yoga/ })[2]!);
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Stretch' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save event' }));
    expect(screen.getAllByRole('button', { name: /Stretch/ })).toHaveLength(6);
    expect(await stored('events')).toMatchObject([{ title: 'Stretch', date: '2026-12-29' }]);

    fireEvent.click(screen.getAllByRole('button', { name: /Stretch/ })[0]!);
    fireEvent.click(screen.getByRole('button', { name: 'Delete the whole series' }));
    expect(await stored('events')).toEqual([]);
  });
});

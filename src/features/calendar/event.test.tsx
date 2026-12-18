import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithData } from '../../test-utils';
import { eventItems, occursOn, type CalendarEvent } from './event';
import { EventForm } from './EventForm';

const event = (overrides: Partial<CalendarEvent> = {}): CalendarEvent => ({
  id: 'e1',
  schemaVersion: 1,
  title: 'Stand-up',
  colour: 'sky',
  date: '2026-12-30',
  start: '09:30',
  end: '09:45',
  ...overrides,
});

describe('events', () => {
  it('happens once without a repeat', () => {
    expect(['2026-12-29', '2026-12-30', '2026-12-31'].map((d) => occursOn(event(), d))).toEqual([
      false,
      true,
      false,
    ]);
  });

  it('repeats across a year end and stops after the chosen number of times', () => {
    const daily = event({ repeat: { type: 'daily' }, endAfter: 3 });
    const days = ['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'];
    expect(days.map((day) => occursOn(daily, day))).toEqual([false, true, true, true, false]);
    expect(eventItems([daily], days).map((item) => item.id)).toEqual([
      'event:e1:2026-12-30',
      'event:e1:2026-12-31',
      'event:e1:2027-01-01',
    ]);
  });

  it('follows chosen weekdays from its first date', () => {
    const mondays = event({ repeat: { type: 'weekdays', days: [0] } });
    expect(occursOn(mondays, '2026-12-28')).toBe(false);
    expect(occursOn(mondays, '2027-01-04')).toBe(true);
  });

  it('asks for a title and an end after the start', () => {
    const onSubmit = vi.fn();
    renderWithData(
      <EventForm date="2026-12-19" start="23:30" submitLabel="Add" onSubmit={onSubmit} />,
    );
    const add = () => fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    add();
    expect(screen.getByRole('alert').textContent).toBe('Give the event a title.');
    // An hour after 23:30 would be tomorrow, so the end stops at the last minute of the day.
    expect(screen.getByLabelText('Ends at')).toHaveProperty('value', '23:59');
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: ' Call ' } });
    fireEvent.change(screen.getByLabelText('Ends at'), { target: { value: '23:00' } });
    add();
    expect(screen.getByRole('alert').textContent).toContain('end after it starts');
    fireEvent.change(screen.getByLabelText('Ends at'), { target: { value: '23:45' } });
    add();

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Call',
      date: '2026-12-19',
      start: '23:30',
      end: '23:45',
      repeat: undefined,
      endAfter: undefined,
    });
  });
});

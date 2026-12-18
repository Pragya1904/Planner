import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { habit } from '../domain/testHabit';
import { HabitForm } from './HabitForm';

const set = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

function submit(existing?: ReturnType<typeof habit>) {
  const onSubmit = vi.fn();
  render(<HabitForm habit={existing} submitLabel="Save" onSubmit={onSubmit} />);
  return { onSubmit, save: () => fireEvent.click(screen.getByRole('button', { name: 'Save' })) };
}

describe('HabitForm', () => {
  it('builds a counted habit on chosen weekdays with a time and an end', () => {
    const { onSubmit, save } = submit();
    set('Title', 'Read');
    fireEvent.click(screen.getByRole('button', { name: '📖' }));
    set('Type', 'count');
    set('Number to reach', '20');
    set('Unit, such as pages', 'pages');
    set('Repeat', 'weekdays');
    fireEvent.click(screen.getByLabelText('Tue'));
    set(/Time of day/, '21:30');
    set('Ends', 'after');
    set('Number of repeats', '12');
    save();

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Read',
      emoji: '📖',
      kind: 'count',
      target: 20,
      unit: 'pages',
      repeat: { type: 'weekdays', days: [0, 2, 3, 4] },
      time: '21:30',
      endAfter: 12,
    });
  });

  it('builds interval and times-a-week repeats', () => {
    const { onSubmit, save } = submit();
    set('Title', 'Call');
    set('Type', 'minutes');
    set('Repeat', 'interval');
    set('Every', '3');
    set('Period', 'month');
    save();
    set('Repeat', 'weekly');
    set('Times a week', '99');
    save();

    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      unit: 'min',
      repeat: { type: 'interval', every: 3, unit: 'month' },
    });
    expect(onSubmit.mock.calls[1]?.[0].repeat).toEqual({ type: 'weekly', times: 7 });
  });

  it('insists on at least one weekday', () => {
    const { onSubmit, save } = submit(habit({ type: 'weekdays', days: [0] }));
    fireEvent.click(screen.getByLabelText('Mon'));
    save();

    expect(screen.getByRole('alert').textContent).toBe('Choose at least one day.');
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

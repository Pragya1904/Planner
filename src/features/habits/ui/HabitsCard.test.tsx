import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithData } from '../../../test-utils';
import HabitsCard from './HabitsCard';

const setup = () => renderWithData(<HabitsCard />);

const click = async (name: string) => fireEvent.click(await screen.findByRole('button', { name }));
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

async function addHabit(title: string) {
  await click('Add habit');
  type('Title', title);
  fireEvent.click(screen.getAllByRole('button', { name: 'Add habit' }).at(-1)!);
}

describe('HabitsCard', () => {
  it('invites a first habit, then adds and ticks it', async () => {
    const stored = setup();
    expect(await screen.findByText(/Plant your first habit/)).toBeDefined();

    await addHabit('Stretch');
    fireEvent.click(screen.getByRole('checkbox', { name: /Stretch/ }));

    expect(screen.getByText('1 of 1 done')).toBeDefined();
    expect(await stored('habits')).toHaveLength(1);
    expect(await stored('habitDays')).toHaveLength(1);
  });

  it('requires a title', async () => {
    setup();
    await addHabit('  ');
    expect(screen.getByRole('alert').textContent).toBe('Give the habit a title.');
  });

  it('renames a habit', async () => {
    setup();
    await addHabit('Read');
    await click('Edit Read');
    type('Title', 'Read a book');
    await click('Save');
    expect(screen.getByText('Read a book')).toBeDefined();
  });

  it.each([
    ['Remove, keep history', 1, 1],
    ['Remove and delete history', 0, 0],
  ])('%s', async (choice, habits, entries) => {
    const stored = setup();
    await addHabit('Gym');
    fireEvent.click(screen.getByRole('checkbox', { name: /Gym/ }));

    await click('Edit Gym');
    await click('Remove habit');
    await click(choice);

    expect(screen.queryByRole('checkbox', { name: /Gym/ })).toBeNull();
    await waitFor(async () => expect(await stored('habits')).toHaveLength(habits));
    const [day] = (await stored('habitDays')) as unknown as { entries: object }[];
    expect(Object.keys(day!.entries)).toHaveLength(entries);
  });

  it('copes with many habits, spreading colours evenly', async () => {
    const stored = setup();
    for (let index = 1; index <= 12; index += 1) await addHabit(`Habit ${index}`);

    expect(screen.getAllByRole('checkbox')).toHaveLength(12);
    const habits = (await stored('habits')) as unknown as { colour: string }[];
    const uses = new Map<string, number>();
    habits.forEach(({ colour }) => uses.set(colour, (uses.get(colour) ?? 0) + 1));
    expect([...uses.values()]).toEqual([2, 2, 2, 2, 2, 2]);
  });
});

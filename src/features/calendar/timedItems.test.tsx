import { fireEvent, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RegistryContext } from '@core/features/RegistryContext';
import { createRegistry } from '@core/features/registry';
import { todosFeature } from '@features/todos';
import { renderWithData } from '../../test-utils';
import TodosCard from '../todos/TodosCard';
import DayTimeline from './DayTimeline';
import { calendarFeature } from './index';

describe('dated to-dos on the timeline', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 11, 19, 9, 0));
  });
  afterEach(() => vi.useRealTimers());

  it('appear for today and can be ticked there, earning XP', async () => {
    const stored = renderWithData(
      <MemoryRouter>
        <RegistryContext value={createRegistry([calendarFeature, todosFeature])}>
          <TodosCard />
          <DayTimeline />
        </RegistryContext>
      </MemoryRouter>,
    );
    const input = await screen.findByLabelText('New to-do');

    fireEvent.change(input, { target: { value: 'Invoice' } });
    fireEvent.click(screen.getByRole('button', { name: 'Set a date and time' }));
    fireEvent.change(screen.getByLabelText('Time'), { target: { value: '16:00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add to-do' }));

    expect(await stored('todos')).toMatchObject([{ due: { date: '2026-12-19', time: '16:00' } }]);
    fireEvent.click(screen.getByRole('checkbox', { name: /^Invoice *16:00$/ }));

    await waitFor(async () => expect(JSON.stringify(await stored('activity'))).toContain('"todo:'));
  });
});

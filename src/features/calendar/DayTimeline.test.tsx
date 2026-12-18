import { fireEvent, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RegistryContext } from '@core/features/RegistryContext';
import { createRegistry } from '@core/features/registry';
import { renderWithData } from '../../test-utils';
import DayTimeline from './DayTimeline';
import { calendarFeature } from './index';

describe('day timeline', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 11, 19, 18, 30));
  });
  afterEach(() => vi.useRealTimers());

  it('starts empty, shows the evening sky and adds an event for today', async () => {
    const stored = renderWithData(
      <MemoryRouter>
        <RegistryContext value={createRegistry([calendarFeature])}>
          <DayTimeline />
        </RegistryContext>
      </MemoryRouter>,
    );
    await screen.findByText(/Nothing scheduled/);
    expect(screen.getByTitle('Now 18:30').closest('.timeline')!.className).toContain('--evening');

    fireEvent.click(screen.getByRole('button', { name: 'Add event' }));
    expect(screen.getByLabelText('Starts')).toHaveProperty('value', '19:00');
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Dinner' } });
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add event' }));

    expect(screen.getByRole('button', { name: /Dinner/ })).toBeDefined();
    expect(await stored('events')).toMatchObject([{ date: '2026-12-19', start: '19:00' }]);
  });
});

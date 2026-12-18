import { fireEvent, screen, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';
import { RegistryContext } from '@core/features/RegistryContext';
import { renderWithData } from '../test-utils';
import { registry } from './features';
import { QuickAdd } from './QuickAdd';

it('opens from the keyboard and adds a to-do', async () => {
  const stored = renderWithData(
    <RegistryContext value={registry}>
      <QuickAdd />
    </RegistryContext>,
  );

  fireEvent.keyDown(window, { key: 'k', metaKey: true });
  fireEvent.click(screen.getByRole('button', { name: 'To-do' }));
  fireEvent.change(await screen.findByLabelText('New to-do'), { target: { value: 'Pay rent' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add to-do' }));

  expect(screen.queryByRole('dialog')).toBeNull();
  await waitFor(async () => expect(await stored('todos')).toMatchObject([{ title: 'Pay rent' }]));
});

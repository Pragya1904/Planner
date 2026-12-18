import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { createRegistry } from '@core/features/registry';
import { RegistryContext } from '@core/features/RegistryContext';
import { TodayPage } from './TodayPage';

it('lays out the cards that features contribute', () => {
  const Card = () => <p>A card</p>;
  const registry = createRegistry([
    {
      id: 'x',
      order: 1,
      widgets: [
        { id: 'a', order: 1, size: 'wide', component: Card },
        { id: 'b', order: 2, component: Card },
      ],
    },
  ]);

  render(
    <RegistryContext value={registry}>
      <TodayPage />
    </RegistryContext>,
  );

  expect(screen.getAllByText('A card')).toHaveLength(2);
});

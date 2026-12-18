import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderWithData } from '../../test-utils';
import ForestCard from './ForestCard';
import SidebarLevel from './SidebarLevel';

it('starts as a level 1 seedling', async () => {
  renderWithData(
    <>
      <ForestCard />
      <SidebarLevel />
    </>,
  );

  expect(await screen.findByText('Level 1, Seedling')).toBeDefined();
  expect(screen.getByText('0 of 50 XP')).toBeDefined();
  expect(screen.getByText('0 earned today')).toBeDefined();
  expect(screen.getByRole('img', { name: 'Level 1, 0 of 50 XP' })).toBeDefined();
});

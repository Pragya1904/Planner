import { fireEvent, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderWithData } from '../../test-utils';
import WaterCard from './WaterCard';

it('counts glasses, never below zero, with a target of 8 that can be changed', async () => {
  const stored = renderWithData(<WaterCard />);
  const remove = await screen.findByRole('button', { name: /Remove a glass/ });
  expect((remove as HTMLButtonElement).disabled).toBe(true);
  expect(screen.getByText(/of 8 glasses/)).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: '+ Pour a glass' }));
  fireEvent.change(screen.getByLabelText('Daily target'), { target: { value: '10' } });

  expect(screen.getByText(/of 10 glasses/)).toBeDefined();
  expect(await stored('waterDays')).toMatchObject([{ glasses: 1 }]);
  expect(await stored('waterSettings')).toMatchObject([{ target: 10 }]);
});

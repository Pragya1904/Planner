import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithData } from '../../test-utils';
import { createTodo, visibleTodos } from './todo';
import TodosCard from './TodosCard';

describe('to-dos', () => {
  it('carries unfinished ones over and drops finished ones the next day', () => {
    const open = createTodo('open', 'a', 1);
    const done = { ...createTodo('done', 'b', 2), doneOn: '2026-12-19' };
    expect(visibleTodos([done, open], '2026-12-19')).toEqual([open, done]);
    expect(visibleTodos([done, open], '2026-12-20')).toEqual([open]);
  });

  it('adds, ticks and deletes, ignoring blank titles', async () => {
    const stored = renderWithData(<TodosCard />);
    const input = await screen.findByLabelText('New to-do');
    fireEvent.click(screen.getByRole('button', { name: 'Add to-do' }));
    fireEvent.change(input, { target: { value: ' Call mum ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add to-do' }));

    fireEvent.click(screen.getByRole('checkbox', { name: 'Call mum' }));
    expect(await stored('todos')).toMatchObject([{ title: 'Call mum' }]);

    fireEvent.click(screen.getByRole('button', { name: 'Delete Call mum' }));
    expect(screen.getByText('Nothing on your list.')).toBeDefined();
  });
});

import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { InMemoryRepository } from '../../infrastructure/memory/InMemoryRepository';
import { DataProvider, useCollection } from './DataContext';
import type { RepositoryFactory } from './Repository';

function Probe() {
  const { status, items, save, remove, retry } = useCollection('things');
  return (
    <>
      <p>
        {status} {items.length}
      </p>
      <button onClick={() => save({ id: 'a', schemaVersion: 1 })}>save</button>
      <button onClick={() => remove('a')}>remove</button>
      <button onClick={retry}>retry</button>
    </>
  );
}

const renderWith = (repository: InMemoryRepository<never>) =>
  render(
    <DataProvider userId="u" repositories={(() => repository) as unknown as RepositoryFactory}>
      <Probe />
      <Probe />
    </DataProvider>,
  );
const press = (name: string) =>
  act(async () => void fireEvent.click(screen.getAllByRole('button', { name })[0]!));

describe('useCollection', () => {
  it('keeps every component using a collection in step', async () => {
    renderWith(new InMemoryRepository<never>());
    await screen.findAllByText('ready 0');

    await press('save');
    expect(screen.getAllByText('ready 1')).toHaveLength(2);
    await press('remove');
    expect(screen.getAllByText('ready 0')).toHaveLength(2);
  });

  it('warns about a failed save until dismissed', async () => {
    const repository = new InMemoryRepository<never>();
    repository.save = () => Promise.reject(new Error('offline'));
    renderWith(repository);

    await screen.findAllByText('ready 0');

    await press('save');
    expect(screen.getByRole('alert').textContent).toContain('could not be saved');
    await press('Dismiss');

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('can retry a failed load', async () => {
    const repository = new InMemoryRepository<never>();
    vi.spyOn(repository, 'list').mockRejectedValueOnce(new Error('offline'));
    renderWith(repository);
    expect((await screen.findAllByText('failed 0')).length).toBe(2);

    await press('retry');

    expect(screen.getAllByText('ready 0')).toHaveLength(2);
  });
});

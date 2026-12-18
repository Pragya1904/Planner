import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { DataProvider } from '@core/data/DataContext';
import type { Entity, RepositoryFactory } from '@core/data/Repository';
import { InMemoryRepository } from '@infrastructure/memory/InMemoryRepository';

/** Renders a component over in-memory data and returns a reader for what was stored. */
export function renderWithData(ui: ReactElement) {
  const stores = new Map<string, InMemoryRepository<Entity>>();
  const repositories = (<T extends Entity>(_: string, name: string) => {
    const repository = stores.get(name) ?? new InMemoryRepository<Entity>();
    stores.set(name, repository);
    return repository as unknown as InMemoryRepository<T>;
  }) as RepositoryFactory;
  render(
    <DataProvider userId="u" repositories={repositories}>
      {ui}
    </DataProvider>,
  );
  return (name: string) => repositories<Entity>('u', name).list();
}

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react';
import { CollectionStore } from './CollectionStore';
import type { Entity, RepositoryFactory } from './Repository';

type GetStore = <T extends Entity>(name: string) => CollectionStore<T>;

const DataContext = createContext<GetStore | null>(null);

interface Props {
  userId: string;
  repositories: RepositoryFactory;
  children: ReactNode;
}

export function DataProvider({ userId, repositories, children }: Props) {
  const [saveFailed, setSaveFailed] = useState(false);
  const [getStore] = useState<GetStore>(() => {
    const stores = new Map<string, CollectionStore<Entity>>();
    return <T extends Entity>(name: string) => {
      let store = stores.get(name);
      if (!store) {
        store = new CollectionStore<Entity>(repositories(userId, name), () => setSaveFailed(true));
        stores.set(name, store);
      }
      return store as unknown as CollectionStore<T>;
    };
  });

  return (
    <DataContext value={getStore}>
      {saveFailed && (
        <div className="banner-error" role="alert">
          A change could not be saved. <button onClick={() => setSaveFailed(false)}>Dismiss</button>
        </div>
      )}
      {children}
    </DataContext>
  );
}

export function useStore<T extends Entity>(name: string): CollectionStore<T> {
  const getStore = useContext(DataContext);
  if (!getStore) throw new Error('useStore needs a DataProvider');
  return getStore<T>(name);
}

/** Every component using the same name shares one store, so they stay in step. */
export function useCollection<T extends Entity>(name: string) {
  const store = useStore<T>(name);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);

  return {
    ...state,
    save: (item: T) => store.save(item),
    remove: (id: string) => store.remove(id),
    retry: () => void store.load(),
  };
}

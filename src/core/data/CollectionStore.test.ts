import { describe, expect, it, vi } from 'vitest';
import { InMemoryRepository } from '../../infrastructure/memory/InMemoryRepository';
import { CollectionStore } from './CollectionStore';

const item = { id: 'a', schemaVersion: 1 };

describe('CollectionStore', () => {
  it('shows a change before the save has finished', async () => {
    const repository = new InMemoryRepository();
    repository.save = () => new Promise(() => {});
    const store = new CollectionStore(repository, vi.fn());
    await store.load();

    store.save(item);

    expect(store.getSnapshot().items).toEqual([item]);
  });

  it('reports a failed save and goes back to the stored data', async () => {
    const repository = new InMemoryRepository();
    repository.save = () => Promise.reject(new Error('offline'));
    const onError = vi.fn();
    const store = new CollectionStore(repository, onError);
    await store.load();

    store.save(item);

    await vi.waitFor(() => expect(store.getSnapshot().items).toEqual([]));
    expect(onError).toHaveBeenCalledOnce();
  });

  it('marks a failed load, and can try again', async () => {
    const repository = new InMemoryRepository();
    const list = vi.spyOn(repository, 'list').mockRejectedValueOnce(new Error('offline'));
    const store = new CollectionStore(repository, vi.fn());

    await store.load();
    expect(store.getSnapshot().status).toBe('failed');
    await store.load();

    expect(store.getSnapshot().status).toBe('ready');
    expect(list).toHaveBeenCalledTimes(2);
  });
});

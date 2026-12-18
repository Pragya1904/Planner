import type { Entity, Repository } from './Repository';

export interface CollectionState<T> {
  status: 'loading' | 'ready' | 'failed';
  items: T[];
}

/**
 * A shared, observable copy of one collection. Changes show immediately and are saved in the
 * background; if a save fails the stored data is reloaded and the failure reported.
 */
export class CollectionStore<T extends Entity> {
  private state: CollectionState<T> = { status: 'loading', items: [] };
  private readonly listeners = new Set<() => void>();
  private loading: Promise<void> | undefined;

  constructor(
    private readonly repository: Repository<T>,
    private readonly onSaveError: () => void,
  ) {}

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    void this.load();
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): CollectionState<T> => this.state;

  load(): Promise<void> {
    this.loading ??= this.fetch();
    return this.loading;
  }

  save(item: T): void {
    const exists = this.state.items.some((existing) => existing.id === item.id);
    const items = exists
      ? this.state.items.map((existing) => (existing.id === item.id ? item : existing))
      : [...this.state.items, item];
    this.publish({ ...this.state, items });
    this.persist(this.repository.save(item));
  }

  remove(id: string): void {
    this.publish({ ...this.state, items: this.state.items.filter((item) => item.id !== id) });
    this.persist(this.repository.remove(id));
  }

  private persist(write: Promise<void>): void {
    write.catch(() => {
      this.onSaveError();
      void this.fetch();
    });
  }

  private async fetch(): Promise<void> {
    try {
      this.publish({ status: 'ready', items: await this.repository.list() });
    } catch {
      this.loading = undefined;
      this.publish({ ...this.state, status: 'failed' });
    }
  }

  private publish(state: CollectionState<T>): void {
    this.state = state;
    this.listeners.forEach((listener) => listener());
  }
}

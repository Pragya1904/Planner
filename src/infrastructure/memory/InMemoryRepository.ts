import type { Entity, Repository } from '@core/data/Repository';

export class InMemoryRepository<T extends Entity> implements Repository<T> {
  private readonly items = new Map<string, T>();

  async get(id: string): Promise<T | undefined> {
    const item = this.items.get(id);
    return item && structuredClone(item);
  }

  async list(): Promise<T[]> {
    return [...this.items.values()].map((item) => structuredClone(item));
  }

  async save(entity: T): Promise<void> {
    this.items.set(entity.id, structuredClone(entity));
  }

  async remove(id: string): Promise<void> {
    this.items.delete(id);
  }
}

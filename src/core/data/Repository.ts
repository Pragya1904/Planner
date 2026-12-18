/** Base shape of everything that is stored. schemaVersion lets later releases migrate old records. */
export interface Entity {
  id: string;
  schemaVersion: number;
}

export interface Repository<T extends Entity> {
  get(id: string): Promise<T | undefined>;
  list(): Promise<T[]>;
  /** Creates the record, or replaces the one with the same id. */
  save(entity: T): Promise<void>;
  remove(id: string): Promise<void>;
}

/** Returns one user's collection. */
export type RepositoryFactory = <T extends Entity>(
  userId: string,
  collection: string,
) => Repository<T>;

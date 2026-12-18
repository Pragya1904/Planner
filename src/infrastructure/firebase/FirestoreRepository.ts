import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore';
import type { Entity, Repository } from '@core/data/Repository';

/** Stores records at users/{userId}/{name}/{id}. */
export class FirestoreRepository<T extends Entity> implements Repository<T> {
  constructor(
    private readonly db: Firestore,
    private readonly userId: string,
    private readonly name: string,
  ) {}

  async get(id: string): Promise<T | undefined> {
    const snapshot = await getDoc(this.ref(id));
    return snapshot.data() as T | undefined;
  }

  async list(): Promise<T[]> {
    const snapshot = await getDocs(collection(this.db, 'users', this.userId, this.name));
    return snapshot.docs.map((item) => item.data() as T);
  }

  async save(entity: T): Promise<void> {
    await setDoc(this.ref(entity.id), entity as DocumentData);
  }

  async remove(id: string): Promise<void> {
    await deleteDoc(this.ref(id));
  }

  private ref(id: string) {
    return doc(this.db, 'users', this.userId, this.name, id);
  }
}

import { describe, expect, it } from 'vitest';
import type { Entity, Repository } from '../../src/core/data/Repository';

export interface Note extends Entity {
  title: string;
}

const note = (id: string, title = id): Note => ({ id, title, schemaVersion: 1 });

/** Behaviour every Repository implementation must share. */
export function describeRepository(name: string, create: () => Repository<Note>) {
  describe(`${name} repository`, () => {
    it('starts empty', async () => {
      const repository = create();
      expect(await repository.list()).toEqual([]);
      expect(await repository.get('missing')).toBeUndefined();
    });

    it('saves and reads back', async () => {
      const repository = create();
      await repository.save(note('a'));
      await repository.save(note('b'));

      expect(await repository.get('a')).toEqual(note('a'));
      expect(await repository.list()).toHaveLength(2);
    });

    it('replaces a record with the same id', async () => {
      const repository = create();
      await repository.save(note('a', 'old'));
      await repository.save(note('a', 'new'));

      expect(await repository.list()).toEqual([note('a', 'new')]);
    });

    it('removes a record, and ignores an unknown id', async () => {
      const repository = create();
      await repository.save(note('a'));
      await repository.remove('a');
      await repository.remove('a');

      expect(await repository.list()).toEqual([]);
    });

    it('does not share object references with the caller', async () => {
      const repository = create();
      const original = note('a', 'kept');
      await repository.save(original);
      original.title = 'changed';

      expect((await repository.get('a'))?.title).toBe('kept');
    });
  });
}

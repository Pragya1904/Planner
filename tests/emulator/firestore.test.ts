import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, type Firestore } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { FirestoreRepository } from '../../src/infrastructure/firebase/FirestoreRepository';
import { describeRepository, type Note } from '../contract/repositoryContract';

let env: RulesTestEnvironment;
let collectionNumber = 0;

const dbFor = (uid?: string) =>
  (uid
    ? env.authenticatedContext(uid)
    : env.unauthenticatedContext()
  ).firestore() as unknown as Firestore;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-planner',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore() as unknown as Firestore, 'allowlist/owner'), {
      owner: true,
    });
  });
});

afterAll(async () => {
  await env.cleanup();
});

describeRepository(
  'Firestore',
  () => new FirestoreRepository<Note>(dbFor('owner'), 'owner', `notes${++collectionNumber}`),
);

describe('security rules', () => {
  const path = 'users/owner/notes/a';

  it('lets the allowlisted owner read and write', async () => {
    await assertSucceeds(setDoc(doc(dbFor('owner'), path), { title: 'mine' }));
    await assertSucceeds(getDoc(doc(dbFor('owner'), path)));
  });

  it('blocks signed-out visitors', async () => {
    await assertFails(getDoc(doc(dbFor(), path)));
    await assertFails(setDoc(doc(dbFor(), path), { title: 'x' }));
  });

  it('blocks a signed-in user who is not allowlisted, even on their own path', async () => {
    await assertFails(getDoc(doc(dbFor('stranger'), 'users/stranger/notes/a')));
    await assertFails(setDoc(doc(dbFor('stranger'), 'users/stranger/notes/a'), { title: 'x' }));
  });

  it("blocks an allowlisted user from another user's data", async () => {
    await assertFails(getDoc(doc(dbFor('owner'), 'users/someone/notes/a')));
  });

  it('never exposes or changes the allowlist', async () => {
    await assertFails(getDoc(doc(dbFor('owner'), 'allowlist/owner')));
    await assertFails(setDoc(doc(dbFor('stranger'), 'allowlist/stranger'), { owner: true }));
  });
});

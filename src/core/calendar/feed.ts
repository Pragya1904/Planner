import { createContext } from 'react';

export type FeedProblem =
  'signed-out' | 'not-allowed' | 'bad-link' | 'unreachable' | 'not-a-calendar' | 'too-large';

export class FeedFailure extends Error {
  constructor(readonly problem: FeedProblem) {
    super(problem);
  }
}

/** Gets the text of an outside calendar, or rejects with a FeedFailure. */
export type FetchFeed = (url: string) => Promise<string>;

/** Null where calendar subscriptions have not been set up. */
export const FeedContext = createContext<FetchFeed | null>(null);

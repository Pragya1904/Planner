import { FeedFailure, type FeedProblem, type FetchFeed } from '@core/calendar/feed';
import { parseFeed, type Feed } from './ics';
import type { Subscription } from './subscription';

export const STALE_AFTER = 60 * 60_000;
const RETRY_AFTER = 5 * 60_000;

export interface FeedState {
  url: string;
  feed?: Feed;
  updatedAt?: number;
  triedAt?: number;
  problem?: FeedProblem;
  loading?: boolean;
}

interface Saved {
  url: string;
  text: string;
  updatedAt: number;
}

const key = (id: string) => `planner.feed.${id}`;

/** The copy kept in this browser, so that events show at once and while offline. */
function restore(id: string, url: string): FeedState {
  try {
    const saved = JSON.parse(localStorage.getItem(key(id)) ?? '') as Saved;
    if (saved.url === url) {
      return { url, feed: parseFeed(saved.text), updatedAt: saved.updatedAt };
    }
  } catch {
    // Nothing usable was kept.
  }
  return { url };
}

/** One copy of each subscribed calendar, shared by everything that shows it. */
class FeedStore {
  private states = new Map<string, FeedState>();
  private readonly listeners = new Set<() => void>();

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = () => this.states;

  /** Fetches if the copy is old, or always when forced. */
  async refresh({ id, url }: Subscription, fetchFeed: FetchFeed, force = false): Promise<void> {
    const known = this.states.get(id);
    const state = known?.url === url ? known : restore(id, url);
    const now = Date.now();
    const fresh = state.updatedAt !== undefined && now - state.updatedAt < STALE_AFTER;
    const failedRecently = state.problem && now - (state.triedAt ?? 0) < RETRY_AFTER;
    if (state.loading || (!force && (fresh || failedRecently))) {
      if (state !== known) this.set(id, state);
      return;
    }

    this.set(id, { ...state, loading: true });
    try {
      const text = await fetchFeed(url);
      let feed: Feed;
      try {
        feed = parseFeed(text);
      } catch {
        throw new FeedFailure('not-a-calendar');
      }
      const updatedAt = Date.now();
      this.keep(id, { url, text, updatedAt });
      this.set(id, { url, feed, updatedAt });
    } catch (error) {
      // The last good copy stays on screen.
      const problem = error instanceof FeedFailure ? error.problem : 'unreachable';
      this.set(id, { ...state, loading: false, problem, triedAt: Date.now() });
    }
  }

  forget(id: string): void {
    localStorage.removeItem(key(id));
    this.states = new Map(this.states);
    this.states.delete(id);
    this.publish();
  }

  /** For tests. */
  clear(): void {
    this.states = new Map();
    this.publish();
  }

  private keep(id: string, saved: Saved): void {
    try {
      localStorage.setItem(key(id), JSON.stringify(saved));
    } catch {
      // Too big to keep: it is fetched again next time.
    }
  }

  private set(id: string, state: FeedState): void {
    this.states = new Map(this.states).set(id, state);
    this.publish();
  }

  private publish(): void {
    this.listeners.forEach((listener) => listener());
  }
}

export const feedStore = new FeedStore();

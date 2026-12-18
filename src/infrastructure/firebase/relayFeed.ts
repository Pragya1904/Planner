import type { Auth } from 'firebase/auth';
import { FeedFailure, type FeedProblem, type FetchFeed } from '@core/calendar/feed';

/** Asks the relay for a calendar, proving who is asking with the user's sign-in token. */
export const relayFeed =
  (relayUrl: string, auth: Auth): FetchFeed =>
  async (url) => {
    const token = await auth.currentUser?.getIdToken();
    if (!token) throw new FeedFailure('signed-out');

    let response: Response;
    try {
      response = await fetch(relayUrl, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
    } catch {
      throw new FeedFailure('unreachable');
    }
    if (response.ok) return response.text();
    const body = (await response.json().catch(() => ({}))) as { error?: FeedProblem };
    throw new FeedFailure(body.error ?? 'unreachable');
  };

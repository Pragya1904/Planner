// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import worker, { checkedUrl, MAX_BYTES } from './worker';

const env = { FIREBASE_PROJECT_ID: 'demo', ALLOWED_ORIGINS: 'https://app.test' };
const token = `x.${btoa(JSON.stringify({ sub: 'user1' }))}.y`;
const calendar = 'BEGIN:VCALENDAR\r\nEND:VCALENDAR';

/** Stands in for the database and the calendar provider. */
function network(provider: () => Response, database = 404) {
  const calls: string[] = [];
  vi.stubGlobal('fetch', async (url: string) => {
    calls.push(url);
    return url.includes('firestore') ? new Response(null, { status: database }) : provider();
  });
  return calls;
}

const ask = (url: unknown, init: { origin?: string; auth?: string; method?: string } = {}) =>
  worker.fetch(
    new Request('https://relay.test/', {
      method: init.method ?? 'POST',
      headers: {
        Origin: init.origin ?? 'https://app.test',
        Authorization: init.auth ?? `Bearer ${token}`,
      },
      body: init.method ? undefined : JSON.stringify({ url }),
    }),
    env,
  );

const reason = async (response: Response) => ((await response.json()) as { error: string }).error;

describe('calendar relay', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('returns the calendar to an allowlisted user of the planner', async () => {
    const calls = network(() => new Response(calendar));
    const response = await ask('webcal://calendar.example.com/a.ics');

    expect(await response.text()).toBe(calendar);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('https://app.test');
    expect(calls).toEqual([
      expect.stringContaining(
        '/projects/demo/databases/(default)/documents/users/user1/meta/access',
      ),
      'https://calendar.example.com/a.ics',
    ]);
  });

  it('refuses other sites, strangers and bad tokens before fetching anything', async () => {
    const calls = network(() => new Response(calendar), 403);

    expect((await ask('https://a.example.com/', { origin: 'https://evil.test' })).status).toBe(403);
    expect((await ask('https://a.example.com/', { auth: 'Bearer junk' })).status).toBe(401);
    expect(calls).toEqual([]);
    expect(await reason(await ask('https://a.example.com/'))).toBe('not-allowed');
    expect(calls).toHaveLength(1);
  });

  it('answers the browser preflight', async () => {
    const response = await ask(undefined, { method: 'OPTIONS' });
    expect(response.status).toBe(204);
  });

  it('accepts only public https addresses', () => {
    for (const bad of [
      'http://calendar.example.com/a.ics',
      'https://localhost/a',
      'https://printer.local/a',
      'https://127.0.0.1/a',
      'https://2130706433/a',
      'https://[::1]/a',
      'https://user:pw@example.com/a',
      'https://example.com:8443/a',
      'not a link',
    ]) {
      expect(() => checkedUrl(bad), bad).toThrow('bad-link');
    }
  });

  it('checks each redirect and gives up on loops', async () => {
    network(() => new Response(null, { status: 302, headers: { Location: 'https://127.0.0.1/' } }));
    expect(await reason(await ask('https://a.example.com/'))).toBe('bad-link');

    network(() => new Response(null, { status: 302, headers: { Location: '/again' } }));
    expect(await reason(await ask('https://a.example.com/'))).toBe('unreachable');
  });

  it('reports dead links, web pages and oversized files', async () => {
    network(() => new Response(null, { status: 404 }));
    expect(await reason(await ask('https://a.example.com/'))).toBe('unreachable');
    network(() => new Response('<html>Sign in</html>'));
    expect(await reason(await ask('https://a.example.com/'))).toBe('not-a-calendar');
    network(() => new Response('x'.repeat(MAX_BYTES + 1)));
    expect(await reason(await ask('https://a.example.com/'))).toBe('too-large');
    expect(await reason(await ask(42))).toBe('bad-link');
  });
});

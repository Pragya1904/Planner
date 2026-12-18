/**
 * Fetches a calendar file for the planner, because calendar providers do not let browsers do it
 * directly. It answers only signed-in users on the planner's allowlist, and keeps and logs nothing.
 */
export interface Env {
  FIREBASE_PROJECT_ID: string;
  ALLOWED_ORIGINS: string;
}

export const MAX_BYTES = 5 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 10_000;

type Failure =
  'signed-out' | 'not-allowed' | 'bad-link' | 'unreachable' | 'not-a-calendar' | 'too-large';

const STATUS: Record<Failure, number> = {
  'signed-out': 401,
  'not-allowed': 403,
  'bad-link': 400,
  unreachable: 502,
  'not-a-calendar': 422,
  'too-large': 413,
};

class Refusal extends Error {
  constructor(readonly reason: Failure) {
    super(reason);
  }
}

/** Only public https addresses with a real host name. */
export function checkedUrl(text: string): URL {
  let url: URL;
  try {
    url = new URL(text.trim().replace(/^webcals?:\/\//i, 'https://'));
  } catch {
    throw new Refusal('bad-link');
  }
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  const isAddress = host.startsWith('[') || /^[\d.]+$/.test(host);
  const isLocal = !host.includes('.') || /\.(local|localhost|internal|home|lan)$/.test(host);
  if (
    url.protocol !== 'https:' ||
    url.port ||
    url.username ||
    url.password ||
    isAddress ||
    isLocal
  ) {
    throw new Refusal('bad-link');
  }
  return url;
}

/**
 * Asks the database, as the caller, for something only an allowlisted user may read. The database
 * checks the token's signature and applies the security rules, so no key is needed here.
 */
async function requireAllowlisted(request: Request, env: Env): Promise<void> {
  const token = request.headers.get('Authorization')?.match(/^Bearer (.+)$/)?.[1];
  let userId: unknown;
  try {
    const payload = token!.split('.')[1]!.replaceAll('-', '+').replaceAll('_', '/');
    userId = (JSON.parse(atob(payload)) as { sub?: unknown }).sub;
  } catch {
    throw new Refusal('signed-out');
  }
  if (typeof userId !== 'string' || !/^[\w-]+$/.test(userId)) throw new Refusal('signed-out');

  const response = await fetch(
    `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents/users/${userId}/meta/access`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  // "Not found" still means the rules let this user look.
  if (response.ok || response.status === 404) return;
  throw new Refusal(response.status === 401 ? 'signed-out' : 'not-allowed');
}

async function download(start: URL): Promise<Response> {
  let url = start;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const response = await fetch(url.href, {
      redirect: 'manual',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { Accept: 'text/calendar' },
    });
    const next = response.headers.get('Location');
    if (response.status < 300 || response.status >= 400 || !next) {
      if (!response.ok) throw new Refusal('unreachable');
      return response;
    }
    // Every step of a redirect has to pass the same checks.
    url = checkedUrl(new URL(next, url).href);
  }
  throw new Refusal('unreachable');
}

async function readLimited(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Refusal('not-a-calendar');
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new Refusal('too-large');
    }
    text += decoder.decode(value, { stream: true });
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? '';
    const allowed = env.ALLOWED_ORIGINS.split(',').includes(origin);
    const headers: Record<string, string> = {
      'Cache-Control': 'no-store',
      Vary: 'Origin',
      ...(allowed && {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        'Access-Control-Allow-Methods': 'POST',
      }),
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (!allowed || request.method !== 'POST') return new Response(null, { status: 403, headers });

    try {
      await requireAllowlisted(request, env);
      const body = (await request.json().catch(() => ({}))) as { url?: unknown };
      if (typeof body.url !== 'string') throw new Refusal('bad-link');
      const text = await readLimited(await download(checkedUrl(body.url)));
      if (!text.trimStart().startsWith('BEGIN:VCALENDAR')) throw new Refusal('not-a-calendar');
      return new Response(text, { headers: { ...headers, 'Content-Type': 'text/calendar' } });
    } catch (error) {
      // The link and the contents are private, so nothing about them is logged.
      const reason = error instanceof Refusal ? error.reason : 'unreachable';
      return Response.json({ error: reason }, { status: STATUS[reason], headers });
    }
  },
};

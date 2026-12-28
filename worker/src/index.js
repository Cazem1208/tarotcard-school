// The little server between the game and the AI. It checks the request, counts the day's messages and asks the AI.
// Nothing she writes is stored or logged here.
import { parseRequest } from './validate.js';
import { buildSystem, withOpening } from './prompt.js';
import { askChain } from './providers.js';
import { left, spend } from './limit.js';
import { LIMITS } from './config.js';

const MAX_BODY = 40000;

// a reply the next request could not carry back is cut at a sentence end
function fit(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.\n'), cut.lastIndexOf('! '), cut.lastIndexOf('? '), cut.lastIndexOf('。'));
  return end > max * .6 ? cut.slice(0, end + 1) : `${cut.slice(0, max - 1).trimEnd()}…`;
}

export async function handle(request, env, fetchImpl = fetch) {
  const origin = request.headers.get('Origin');
  const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map(s => s.trim()).filter(Boolean);
  const ok = origin !== null && allowed.includes(origin);
  const reply = (status, data) => new Response(data === null ? null : JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...(ok ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' } : {}),
    },
  });

  if (!ok) return reply(403, { error: 'origin' });
  if (request.method === 'OPTIONS') return reply(204, null);
  if (request.method !== 'POST') return reply(405, { error: 'method' });

  try {
    const raw = await request.text();
    let body;
    try { body = raw.length <= MAX_BODY ? JSON.parse(raw) : null; } catch { body = null; }
    const parsed = parseRequest(body);
    if (!parsed.ok) return reply(400, { error: 'bad' });

    const who = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    const before = await left(env.LIMITS_KV, who);
    if (before <= 0) return reply(429, { error: 'limit', left: 0 });

    const answer = await askChain(buildSystem(parsed.reading), withOpening(parsed.messages), env, fetchImpl);
    if (!answer) return reply(503, { error: 'busy', left: before });

    let after;
    try { after = await spend(env.LIMITS_KV, who); } catch { after = Math.max(0, before - 1); } // a reply already written is still hers
    return reply(200, { text: fit(answer.text, LIMITS.replyChars), left: after, by: answer.by });
  } catch {
    return reply(503, { error: 'busy' }); // never a bare crash: the game needs the CORS headers to read it
  }
}

export default { fetch: (request, env) => handle(request, env) };

// The little server between the game and the AI. It checks the request, counts the day's messages and asks the AI.
// Nothing she writes is stored or logged here.
import { parseRequest } from './validate.js';
import { buildSystem, withOpening } from './prompt.js';
import { askChain } from './providers.js';
import { left, spend } from './limit.js';

const MAX_BODY = 40000;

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

  const after = await spend(env.LIMITS_KV, who);
  return reply(200, { text: answer.text, left: after, by: answer.by });
}

export default { fetch: (request, env) => handle(request, env) };

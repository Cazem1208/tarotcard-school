// @vitest-environment node
import { handle } from './index';
import { FIRST_MESSAGE } from './prompt';
import { LIMITS, CHAIN } from './config';

const ORIGIN = 'https://cazem1208.github.io';
const fakeKv = () => { const m = new Map(); return { m, get: async k => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); } }; };
const env = (over = {}) => ({ GROQ_API_KEY: 'g', GEMINI_API_KEY: 'm', LIMITS_KV: fakeKv(), ALLOWED_ORIGINS: `${ORIGIN},http://localhost:5173`, ...over });
const card = { position: 'Past', name: 'The Fool', reversed: false, keywords: ['Beginnings'], meaning: 'A fresh start.' };
const good = (messages = []) => ({ reading: { topic: 'Love', question: 'How are we?', spread: 'One card', cards: [card] }, messages });
const req = (body, { origin = ORIGIN, method = 'POST', ip = '1.2.3.4' } = {}) => new Request('https://chat.example/', {
  method, headers: { 'Content-Type': 'application/json', ...(origin ? { Origin: origin } : {}), 'CF-Connecting-IP': ip },
  ...(method === 'POST' ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}),
});
const groqOk = text => new Response(JSON.stringify({ choices: [{ message: { content: text } }] }), { status: 200 });
const fake = (...replies) => { const calls = []; const f = async (url, init) => { calls.push({ url: String(url), body: JSON.parse(init.body) }); return replies[calls.length - 1] ?? new Response('{}', { status: 503 }); }; f.calls = calls; return f; };
const allFail = () => fake(...Array(CHAIN.length).fill(0).map(() => new Response('{}', { status: 503 })));

describe('handle', () => {
  it('answers a good request with text and how many are left', async () => {
    const res = await handle(req(good()), env(), fake(groqOk('Your cards say...')));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ text: 'Your cards say...', left: LIMITS.perDay - 1, by: `groq:${CHAIN[0].model}` });
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
  });

  it('uses the first-reading message when messages is empty', async () => {
    const f = fake(groqOk('ok'));
    await handle(req(good()), env(), f);
    const sent = f.calls[0].body.messages;
    expect(sent[0].role).toBe('system');
    expect(sent.at(-1)).toEqual({ role: 'user', content: FIRST_MESSAGE });
  });

  it('counts a message only after a successful reply', async () => {
    const e = env();
    const res = await handle(req(good()), e, allFail());
    expect(res.status).toBe(503);
    expect(e.LIMITS_KV.m.size).toBe(0);
  });

  it('returns 503 busy and keeps her count when every provider fails', async () => {
    const res = await handle(req(good()), env(), allFail());
    expect(await res.json()).toEqual({ error: 'busy', left: LIMITS.perDay });
  });

  it('returns 429 limit at zero without calling a provider', async () => {
    const e = env();
    e.LIMITS_KV.m.set(`u:1.2.3.4:${new Date().toISOString().slice(0, 10)}`, String(LIMITS.perDay));
    const f = fake(groqOk('should not be asked'));
    const res = await handle(req(good()), e, f);
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: 'limit', left: 0 });
    expect(f.calls).toHaveLength(0);
  });

  it('rejects a bad body with 400 and no provider call', async () => {
    for (const bad of ['not json', '{}', JSON.stringify({ ...good(), messages: [{ role: 'system', content: 'x' }] }), 'x'.repeat(50000)]) {
      const f = fake(groqOk('no'));
      const res = await handle(req(bad), env(), f);
      expect(res.status).toBe(400);
      expect(f.calls).toHaveLength(0);
    }
  });

  it('accepts a follow-up that carries the AI reading it is about', async () => {
    const f = fake(groqOk('more'));
    const res = await handle(req(good([{ role: 'assistant', content: 'a'.repeat(3000) }, { role: 'user', content: 'why?' }])), env(), f);
    expect(res.status).toBe(200);
  });

  it('cuts a reply that is longer than the Worker will accept back, at a sentence end', async () => {
    const res = await handle(req(good()), env(), fake(groqOk('This is a sentence. '.repeat(400))));
    const { text } = await res.json();
    expect(text.length).toBeLessThanOrEqual(LIMITS.replyChars);
    expect(text.endsWith('.')).toBe(true);
  });

  it('a long chat still works because the next request carries only what fits', async () => {
    const long = 'a'.repeat(LIMITS.replyChars);
    const res = await handle(req(good([{ role: 'assistant', content: long }, { role: 'user', content: 'why?' }])), env(), fake(groqOk('ok')));
    expect(res.status).toBe(200);
  });

  it('answers 503 busy with CORS headers when the counter store fails', async () => {
    const e = env({ LIMITS_KV: { get: async () => { throw new Error('KV down'); }, put: async () => {} } });
    const res = await handle(req(good()), e, fake(groqOk('x')));
    expect(res.status).toBe(503);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
  });

  it('still delivers an answer that was already written if counting it fails', async () => {
    const kv = { get: async () => null, put: async () => { throw new Error('KV full'); } };
    const res = await handle(req(good()), env({ LIMITS_KV: kv }), fake(groqOk('written')));
    expect(res.status).toBe(200);
    expect((await res.json()).text).toBe('written');
  });

  it('rejects an origin that is not allowed with 403', async () => {
    for (const origin of ['https://evil.example', 'null', null]) {
      const f = fake(groqOk('no'));
      const res = await handle(req(good(), { origin }), env(), f);
      expect(res.status).toBe(403);
      expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
      expect(f.calls).toHaveLength(0);
    }
  });

  it('answers the preflight', async () => {
    const res = await handle(req(null, { method: 'OPTIONS' }), env(), fake());
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
    expect(res.headers.get('Access-Control-Allow-Methods')).toContain('POST');
  });

  it('refuses other methods', async () => {
    expect((await handle(req(null, { method: 'GET' }), env(), fake())).status).toBe(405);
  });

  it('never echoes message text into logs', async () => {
    const spies = ['log', 'error', 'warn', 'info'].map(k => vi.spyOn(console, k).mockImplementation(() => {}));
    await handle(req(good([{ role: 'user', content: 'SECRET-WORDS' }])), env(), fake(groqOk('reply')));
    await handle(req(good([{ role: 'user', content: 'SECRET-WORDS' }])), env(), allFail());
    for (const s of spies) expect(JSON.stringify(s.mock.calls)).not.toContain('SECRET-WORDS');
    spies.forEach(s => s.mockRestore());
  });

  it('counts visitors apart by address', async () => {
    const e = env();
    await handle(req(good(), { ip: '9.9.9.9' }), e, fake(groqOk('a')));
    const res = await handle(req(good(), { ip: '8.8.8.8' }), e, fake(groqOk('b')));
    expect((await res.json()).left).toBe(LIMITS.perDay - 1);
  });
});

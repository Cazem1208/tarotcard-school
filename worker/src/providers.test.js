// @vitest-environment node
import { askChain } from './providers';
import { CHAIN, LIMITS } from './config';

const env = { GROQ_API_KEY: 'g-key', GEMINI_API_KEY: 'm-key' };
const msgs = [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'hello' }, { role: 'user', content: 'why?' }];
const groqOk = text => new Response(JSON.stringify({ choices: [{ message: { content: text } }] }), { status: 200 });
const geminiOk = text => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), { status: 200 });
const fail = status => new Response('{}', { status });

// answers each call from a list, in order, and remembers what was sent
const fake = (...replies) => {
  const calls = [];
  const f = async (url, init) => { calls.push({ url: String(url), init, body: init?.body ? JSON.parse(init.body) : null }); const r = replies[calls.length - 1]; if (r instanceof Error) throw r; return r; };
  f.calls = calls; return f;
};
const groqCount = CHAIN.filter(c => c.kind === 'groq').length;

describe('askChain', () => {
  it('uses the first Groq model when it answers', async () => {
    const f = fake(groqOk('hello there'));
    expect(await askChain('SYS', msgs, env, f)).toEqual({ text: 'hello there', by: `groq:${CHAIN[0].model}` });
    expect(f.calls).toHaveLength(1);
    expect(f.calls[0].url).toContain('api.groq.com');
    expect(f.calls[0].body.model).toBe(CHAIN[0].model);
    expect(f.calls[0].body.messages[0]).toEqual({ role: 'system', content: 'SYS' });
    expect(f.calls[0].init.headers.Authorization).toBe('Bearer g-key');
  });

  it('moves to the next model after a 429', async () => {
    const f = fake(fail(429), groqOk('second'));
    const r = await askChain('SYS', msgs, env, f);
    expect(r.text).toBe('second');
    expect(f.calls[1].body.model).toBe(CHAIN[1].model);
  });

  it('moves to Gemini after every Groq model fails', async () => {
    const f = fake(...Array(groqCount).fill(fail(500)), geminiOk('from gemini'));
    const r = await askChain('SYS', msgs, env, f);
    expect(r.text).toBe('from gemini');
    expect(f.calls.at(-1).url).toContain('generativelanguage.googleapis.com');
  });

  it('maps assistant turns to the model role for Gemini', async () => {
    const f = fake(...Array(groqCount).fill(fail(500)), geminiOk('ok'));
    await askChain('SYS', msgs, env, f);
    const body = f.calls.at(-1).body;
    expect(body.contents.map(c => c.role)).toEqual(['user', 'model', 'user']);
    expect(body.contents[1].parts[0].text).toBe('hello');
    expect(body.systemInstruction.parts[0].text).toBe('SYS');
  });

  it('returns null when everything fails', async () => {
    const f = fake(...Array(CHAIN.length).fill(fail(503)));
    expect(await askChain('SYS', msgs, env, f)).toBeNull();
    expect(f.calls).toHaveLength(CHAIN.length);
  });

  it('treats a network error like a failed reply', async () => {
    const f = fake(new Error('offline'), groqOk('still here'));
    expect((await askChain('SYS', msgs, env, f)).text).toBe('still here');
  });

  it('treats an empty answer like a failed reply', async () => {
    const f = fake(groqOk('   '), groqOk('real'));
    expect((await askChain('SYS', msgs, env, f)).text).toBe('real');
  });

  it('gives every provider call a time limit', async () => {
    const seen = [];
    const f = async (url, init) => { seen.push(init.signal); return seen.length < 3 ? fail(500) : groqOk('ok'); };
    await askChain('SYS', msgs, env, f);
    expect(seen.length).toBe(3);
    for (const sig of seen) expect(sig).toBeInstanceOf(AbortSignal);
  });

  it('sends max_tokens from LIMITS', async () => {
    const f = fake(groqOk('x'));
    await askChain('SYS', msgs, env, f);
    expect(f.calls[0].body.max_tokens).toBe(LIMITS.maxTokens);
  });

  it('skips a provider whose key is missing', async () => {
    const f = fake(geminiOk('only gemini'));
    const r = await askChain('SYS', msgs, { GEMINI_API_KEY: 'm-key' }, f);
    expect(r.text).toBe('only gemini');
    expect(f.calls).toHaveLength(1);
  });

  it('never puts a key in a URL', async () => {
    const f = fake(...Array(groqCount).fill(fail(500)), geminiOk('ok'));
    await askChain('SYS', msgs, env, f);
    for (const c of f.calls) { expect(c.url).not.toContain('g-key'); expect(c.url).not.toContain('m-key'); }
    expect(f.calls.at(-1).init.headers['x-goog-api-key']).toBe('m-key');
  });
});

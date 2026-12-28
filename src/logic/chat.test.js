import { readingPayload, ask, ChatError } from './chat';
import { TOPICS, SPREADS, meaning } from './reading';
import { CARDS } from '../data/cards';
import { VOICES } from '../i18n';
import { parseRequest } from '../../worker/src/validate';

const love = TOPICS.find(t => t.key === 'love');
const three = SPREADS.find(s => s.key === 'time');
const json = (status, data) => new Response(JSON.stringify(data), { status });

describe('readingPayload', () => {
  const drawn = [{ id: 0, reversed: false }, { id: 16, reversed: true }, { id: 17, reversed: false }];

  it('lists each position with its card and reversed flag', () => {
    const p = readingPayload(love, ' How are we? ', three, drawn);
    expect(p.topic).toBe('Love');
    expect(p.question).toBe('How are we?');
    expect(p.spread).toBe(three.name);
    expect(p.cards.map(c => [c.position, c.name, c.reversed])).toEqual([
      ['Past', CARDS[0].name, false], ['Present', CARDS[16].name, true], ['Future', CARDS[17].name, false],
    ]);
  });

  it('a reversed card carries the reversed meaning', () => {
    const p = readingPayload(love, '', three, drawn);
    expect(p.cards[1].meaning).toBe(CARDS[16].reversed.text);
    expect(p.cards[1].keywords).toEqual(CARDS[16].reversed.keywords);
    expect(p.cards[0].meaning).toBe(meaning(drawn[0], 'love').text);
  });
});

describe('ask', () => {
  const reading = { topic: 'Love', question: '', spread: 'x', cards: [] };

  it('posts reading and messages as JSON and returns text and left', async () => {
    const calls = [];
    const f = async (url, init) => { calls.push({ url, init }); return json(200, { text: 'Hi', left: 14, by: 'groq:x' }); };
    const out = await ask('https://chat.example/', reading, [{ role: 'user', content: 'why?' }], f);
    expect(out).toEqual({ text: 'Hi', left: 14 });
    expect(calls[0].url).toBe('https://chat.example/');
    expect(calls[0].init.method).toBe('POST');
    expect(JSON.parse(calls[0].init.body)).toEqual({ reading, messages: [{ role: 'user', content: 'why?' }] });
  });

  const kindOf = async f => { try { await ask('u', reading, [], f); } catch (e) { return e instanceof ChatError ? e.kind : 'other'; } return 'none'; };

  it('429 becomes a limit error', async () => { expect(await kindOf(async () => json(429, { error: 'limit', left: 0 }))).toBe('limit'); });
  it('503 becomes a busy error', async () => { expect(await kindOf(async () => json(503, { error: 'busy' }))).toBe('busy'); });
  it('a network failure becomes an offline error', async () => { expect(await kindOf(async () => { throw new TypeError('Failed to fetch'); })).toBe('offline'); });
  it('a refused address becomes its own error', async () => { expect(await kindOf(async () => json(403, { error: 'origin' }))).toBe('refused'); });
  it('a request that takes too long becomes a busy error', async () => { expect(await kindOf(async () => { throw new DOMException('slow', 'TimeoutError'); })).toBe('busy'); });
  it('gives the request a time limit', async () => {
    let signal;
    await ask('u', reading, [], async (url, init) => { signal = init.signal; return json(200, { text: 'x', left: 1 }); });
    expect(signal).toBeInstanceOf(AbortSignal);
  });
  it('sends only the last 8 messages, so a long chat never grows past what the server accepts', async () => {
    const many = Array.from({ length: 13 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `m${i}` }));
    let sent;
    await ask('u', reading, many, async (url, init) => { sent = JSON.parse(init.body).messages; return json(200, { text: 'x', left: 1 }); });
    expect(sent).toHaveLength(8);
    expect(sent.at(-1).content).toBe('m12');
  });
  it('a non-JSON reply becomes a busy error', async () => { expect(await kindOf(async () => new Response('<html>', { status: 200 }))).toBe('busy'); });
  it('a reply with no text becomes a busy error', async () => { expect(await kindOf(async () => json(200, { left: 3 }))).toBe('busy'); });
});

test('the chat server accepts every card, both ways up, in both languages and on every topic', () => {
  const one = SPREADS.find(s => s.key === 'one');
  for (const voice of Object.values(VOICES)) for (const topic of TOPICS) for (const { id } of CARDS) for (const reversed of [false, true]) {
    const reading = readingPayload(topic, topic.questions[0], one, [{ id, reversed }], voice);
    expect([id, reversed, parseRequest({ reading, messages: [] }).ok]).toEqual([id, reversed, true]);
  }
});

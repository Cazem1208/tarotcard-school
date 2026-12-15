import { readingPayload, ask, ChatError } from './chat';
import { TOPICS, SPREADS, meaning } from './reading';
import { CARDS } from '../data/cards';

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
  it('a refused origin becomes an offline error', async () => { expect(await kindOf(async () => json(403, { error: 'origin' }))).toBe('offline'); });
  it('a non-JSON reply becomes a busy error', async () => { expect(await kindOf(async () => new Response('<html>', { status: 200 }))).toBe('busy'); });
  it('a reply with no text becomes a busy error', async () => { expect(await kindOf(async () => json(200, { left: 3 }))).toBe('busy'); });
});

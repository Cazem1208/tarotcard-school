// Talks to the chat server. The game sends only the cards, the topic and what she types.
import { CARDS } from '../data/cards';
import { meaning } from './reading';

export class ChatError extends Error {
  constructor(kind) { super(kind); this.kind = kind; }
}

// `chosen` is the spread, `drawn` the cards in the order they lie in it
export function readingPayload(topic, question, chosen, drawn) {
  return {
    topic: topic.name,
    question: question.trim(),
    spread: chosen.name,
    cards: drawn.map((d, i) => {
      const says = meaning(d, topic.key);
      return { position: chosen.positions[i].title, name: CARDS[d.id].name, reversed: !!d.reversed, keywords: says.keywords, meaning: says.text };
    }),
  };
}

export async function ask(url, reading, messages, fetchImpl = fetch) {
  let res;
  try {
    res = await fetchImpl(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reading, messages }) });
  } catch { throw new ChatError('offline'); }
  if (res.status === 429) throw new ChatError('limit');
  if (res.status === 403) throw new ChatError('offline');
  let data = null;
  try { data = await res.json(); } catch { /* handled below */ }
  if (!res.ok || typeof data?.text !== 'string' || !data.text) throw new ChatError('busy');
  return { text: data.text, left: Number.isFinite(data.left) ? data.left : 0 };
}

// Checks what the game sends. Anything odd is refused before a provider is ever called.
import { LIMITS } from './config.js';

const text = (v, max, { empty = false } = {}) => typeof v === 'string' && v.length <= max && (empty || v.trim().length > 0);
const fail = error => ({ ok: false, error });

function cardOf(c) {
  if (!c || typeof c !== 'object') return null;
  const { position, name, reversed, keywords, meaning } = c;
  if (!text(position, 40) || !text(name, 40) || typeof reversed !== 'boolean' || !text(meaning, 1200)) return null;
  if (!Array.isArray(keywords) || keywords.length > 6 || !keywords.every(k => text(k, 30))) return null;
  return { position, name, reversed, keywords, meaning };
}

export function parseRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('bad');
  const { reading, messages } = body;
  if (!reading || typeof reading !== 'object') return fail('bad');
  const { topic, question, spread, cards } = reading;
  if (!text(topic, 40) || !text(question, 400, { empty: true }) || !text(spread, 60)) return fail('bad');
  if (!Array.isArray(cards) || cards.length < 1 || cards.length > LIMITS.cards) return fail('bad');
  const checked = cards.map(cardOf);
  if (checked.includes(null)) return fail('bad');

  if (!Array.isArray(messages)) return fail('bad');
  for (const m of messages) {
    if (!m || typeof m !== 'object' || !['user', 'assistant'].includes(m.role) || !text(m.content, m.role === 'user' ? LIMITS.chars : LIMITS.replyChars)) return fail('bad');
  }
  const kept = messages.slice(-LIMITS.keep).map(({ role, content }) => ({ role, content }));
  if (kept.length && kept.at(-1).role !== 'user') return fail('bad');
  return { ok: true, reading: { lang: reading.lang === 'zh' ? 'zh' : 'en', topic, question, spread, cards: checked }, messages: kept };
}

import { CARDS } from '../data/cards';

const KEY = 'tarot.v1';
const isCard = c => !!CARDS[c?.id];
const drawn = c => ({ id: c.id, reversed: c.reversed === true });
const text = v => (typeof v === 'string' ? v : '');

export function loadSave(storage) {
  const calm = !!globalThis.window?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let held = null;
  try { held = JSON.parse(storage.getItem(KEY)); } catch { /* blocked or junk: start fresh */ }
  return {
    passed: Array.isArray(held?.passed) ? held.passed.filter(Number.isInteger) : [],
    // the card of the day: { day, id, reversed }
    daily: isCard(held?.daily) ? { day: text(held.daily.day), ...drawn(held.daily) } : null,
    // finished readings, newest first
    journal: Array.isArray(held?.journal) ? held.journal.filter(e => Number.isFinite(e?.at) && Array.isArray(e.cards) && e.cards.length && e.cards.every(isCard))
      .map(e => ({ at: e.at, topic: text(e.topic), question: text(e.question), spread: text(e.spread), cards: e.cards.map(drawn), note: text(e.note) })) : [],
    settings: {
      lang: held?.settings?.lang === 'zh' ? 'zh' : 'en',
      mute: held?.settings?.mute === true,
      lessShake: typeof held?.settings?.lessShake === 'boolean' ? held.settings.lessShake : calm,
    },
  };
}

export function writeSave(storage, save) {
  try { storage.setItem(KEY, JSON.stringify(save)); return true; } catch { return false; }
}

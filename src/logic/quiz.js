import { CARDS } from '../data/cards';
import { LESSONS, reviewIds } from './lessons';

const KINDS = ['picture', 'keywords', 'short'];

export function shuffle(list, rng = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Decides how tricky the quiz feels: cards she has already seen come first as wrong answers.
export function pickWrong(cardId, seenIds, rng = Math.random) {
  const seen = shuffle(seenIds.filter(id => id !== cardId), rng);
  const rest = shuffle(CARDS.filter(c => c.id !== cardId && !seen.includes(c.id)), rng);
  const kin = c => c.suit === CARDS[cardId].suit; // then cards of the same suit, which are the easiest to mix up
  return [...seen, ...rest.filter(kin).map(c => c.id), ...rest.filter(c => !kin(c)).map(c => c.id)].slice(0, 3);
}

export function buildQuiz(index, rng = Math.random) {
  const fresh = LESSONS[index].cardIds, review = reviewIds(index);
  const asked = [];
  const add = id => {
    const used = asked.filter(q => q.cardId === id).map(q => q.kind);
    const kind = shuffle(KINDS.filter(k => !used.includes(k)), rng)[0];
    if (kind) asked.push({ cardId: id, kind });
  };
  shuffle(fresh, rng).forEach(add);
  shuffle(review, rng).slice(0, 5 - asked.length).forEach(add);
  for (let i = 0; asked.length < 5; i++) add(fresh[i % fresh.length]); // not enough old cards yet
  const seen = [...fresh, ...review];
  return shuffle(asked.slice(0, 5), rng).map(q => ({ ...q, options: shuffle([q.cardId, ...pickWrong(q.cardId, seen, rng)], rng) }));
}

export const passed = correct => correct >= 4;

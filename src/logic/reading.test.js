import { TOPICS, SPREADS, spreadsFor, shuffle, cut, meaning, answer, story } from './reading';
import { SIGNS, signOf } from '../data/astro';
import { CARDS } from '../data/cards';

const rigged = values => { let i = 0; return () => values[i++ % values.length]; };

test('a shuffle keeps all 22 cards, each once', () => {
  const deck = shuffle(Math.random, true);
  expect(deck.map(c => c.id).sort((a, b) => a - b)).toEqual(CARDS.map(c => c.id));
});
test('cards land upside down only when reversed cards are wanted', () => {
  expect(shuffle(rigged([.1]), true).every(c => c.reversed)).toBe(true);
  expect(shuffle(rigged([.1]), false).some(c => c.reversed)).toBe(false);
});
test('cutting moves a pile to the top without losing a card', () => {
  const deck = [...Array(22).keys()];
  expect(cut(deck, 0)).toEqual(deck);
  expect(cut(deck, 1)[0]).toBe(7);
  expect(cut(deck, 2)[0]).toBe(14);
  expect([...cut(deck, 2)].sort((a, b) => a - b)).toEqual(deck);
});
test('the relationship spread is offered for love only', () => {
  expect(spreadsFor('love').map(s => s.key)).toContain('relationship');
  expect(spreadsFor('work').map(s => s.key)).not.toContain('relationship');
});
test('spreads have the positions people use', () => {
  const sizes = Object.fromEntries(SPREADS.map(s => [s.key, s.positions.length]));
  expect(sizes).toEqual({ one: 1, time: 3, advice: 3, relationship: 3, yesno: 1, celtic: 10 });
});
test('a card speaks to the topic, or to its reversed meaning', () => {
  expect(meaning({ id: 8, reversed: false }, 'love').text).toBe(CARDS[8].love);
  expect(meaning({ id: 8, reversed: false }, 'me').text).toBe(CARDS[8].upright);
  expect(meaning({ id: 8, reversed: true }, 'love').text).toBe(CARDS[8].reversed.text);
});
test('yes or no: upright is yes, upside down is no', () => {
  expect(answer({ id: 0, reversed: false })).toBe('Yes');
  expect(answer({ id: 0, reversed: true })).toBe('No');
});
test('the story names every position and its card', () => {
  const lines = story(SPREADS.find(s => s.key === 'time'), [{ id: 0 }, { id: 8 }, { id: 17, reversed: true }]);
  expect(lines).toEqual(['Past: The Fool, a fresh start taken with an open heart.', `Present: Strength, ${CARDS[8].short[0].toLowerCase()}${CARDS[8].short.slice(1)}`, `Future: The Star reversed, ${CARDS[17].reversed.short[0].toLowerCase()}${CARDS[17].reversed.short.slice(1)}`]);
});
test('each of the twelve signs has its own card', () => {
  expect(SIGNS).toHaveLength(12);
  expect(new Set(SIGNS.map(s => s.card)).size).toBe(12);
  expect(signOf(8)).toEqual({ name: 'Leo', kind: 'sign' });
  expect(signOf(19)).toEqual({ name: 'the Sun', kind: 'planet' });
  expect(CARDS.every(c => signOf(c.id))).toBe(true);
});
test('every topic offers questions to start from', () => {
  expect(TOPICS.map(t => t.key)).toEqual(['love', 'work', 'money', 'me', 'today']);
  expect(TOPICS.every(t => t.questions.length >= 2)).toBe(true);
});

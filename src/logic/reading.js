// The rules of a reading, as people do it with a real deck: a topic, a question, shuffle, cut, draw into a spread.
import { CARDS } from '../data/cards';
import { VOICES } from '../i18n';

export const TOPICS = [
  { key: 'love', name: 'Love', hint: 'Someone, or the wish for someone', questions: ['What do I need to know about my love life right now?', 'How can we understand each other better?', 'What is in the way of the love I want?'] },
  { key: 'work', name: 'Study and work', hint: 'Classes, projects, the next step', questions: ['What should I focus on in my studies?', 'What will help me with this project?', 'Which strength of mine am I not using?'] },
  { key: 'money', name: 'Money', hint: 'Saving, spending, plans', questions: ['What should I notice about how I spend?', 'What will help me feel steadier about money?'] },
  { key: 'me', name: 'Myself', hint: 'Feelings, habits, growth', questions: ['What do I need to hear today?', 'What am I ready to let go of?', 'Where am I growing without noticing?'] },
  { key: 'today', name: 'Card of the day', hint: 'One thought to carry with you', questions: ['What should I keep in mind today?', 'What kind of day is this?'] },
];

const spread = (key, name, about, positions) => ({ key, name, about, positions: positions.map(([title, asks]) => ({ title, asks })) });
export const SPREADS = [
  spread('one', 'One card', 'The simplest reading, and the best one to learn with.', [['Your card', 'What matters most here']]),
  spread('time', 'Past, present, future', 'Three cards that tell how something is moving.', [['Past', 'What led here'], ['Present', 'Where things stand'], ['Future', 'Where this is heading']]),
  spread('advice', 'Situation, obstacle, advice', 'Three cards for when you want to know what to do.', [['Situation', 'What is going on'], ['Obstacle', 'What makes it hard'], ['Advice', 'What may help']]),
  spread('relationship', 'You, them, between you', 'Three cards about two people.', [['You', 'What you bring'], ['Them', 'What they bring'], ['Between you', 'What you make together']]),
  spread('yesno', 'Yes or no', 'One card. Upright means yes, reversed means no.', [['The answer', 'Which way it leans']]),
  spread('celtic', 'Celtic Cross', 'Ten cards, the famous big spread. Best once you know the cards.', [
    ['The present', 'The heart of the matter'], ['The challenge', 'What crosses you'], ['The root', 'What lies underneath'], ['The recent past', 'What is passing'],
    ['The aim', 'What you reach for'], ['The near future', 'What comes next'], ['You', 'How you stand in this'], ['Around you', 'People and surroundings'],
    ['Hopes and fears', 'What you want or dread'], ['The outcome', 'Where it all leads'],
  ]),
];
export const spreadsFor = topic => SPREADS.filter(s => s.key !== 'relationship' || topic === 'love');

export function shuffle(rng = Math.random, reversals = true, majorOnly = false) {
  const deck = CARDS.filter(c => !majorOnly || !c.suit).map(c => c.id);
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck.map(id => ({ id, reversed: reversals && rng() < .3 }));
}

// the deck is cut in three, and the chosen pile goes on top
export function cut(deck, pile) {
  const at = Math.floor(deck.length / 3 * pile);
  return [...deck.slice(at), ...deck.slice(0, at)];
}

export function meaning({ id, reversed }, topic, cards = CARDS) {
  const card = cards[id];
  if (reversed) return { keywords: card.reversed.keywords, short: card.reversed.short, text: card.reversed.text };
  return { keywords: card.keywords, short: card.short, text: card[topic] && ['love', 'work', 'money'].includes(topic) ? card[topic] : card.upright };
}

export const answer = drawn => (drawn.reversed ? 'No' : 'Yes');

const lower = text => text[0].toLowerCase() + text.slice(1);
export const story = (chosen, drawn, { t, cards } = VOICES.en) => drawn.map((d, i) =>
  t(d.reversed ? '{place}: {card} reversed, {says}' : '{place}: {card}, {says}',
    { place: t(chosen.positions[i].title), card: cards[d.id].name, says: lower(meaning(d, 'me', cards).short) }));

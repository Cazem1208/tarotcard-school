import { CARDS } from '../data/cards';

const groups = [];
for (let i = 0; i < CARDS.length; i += 3) groups.push(CARDS.slice(i, i + 3).map(c => c.id));

// upright lessons first, then the same groups reversed
export const LESSONS = [false, true].flatMap(reversed => groups.map(cardIds => ({ reversed, cardIds })))
  .map((lesson, index) => ({ index, ...lesson }));

export const isOpen = (index, passedList) => !!LESSONS[index] && (index === 0 || passedList.includes(index - 1));

export const reviewIds = index => LESSONS
  .filter(l => l.index < index && l.reversed === LESSONS[index].reversed)
  .flatMap(l => l.cardIds);

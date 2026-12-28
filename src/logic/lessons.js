import { CARDS } from '../data/cards';
import { CHAPTERS } from '../data/suits';

// Major Arcana three at a time; each suit as Ace to Three, Four to Six, Seven to Ten, and the court
const groupsOf = chapter => {
  const ids = CARDS.filter(c => (c.suit ?? 'major') === chapter).map(c => c.id);
  if (chapter === 'major') return ids.reduce((all, id, i) => { if (i % 3 === 0) all.push([]); all.at(-1).push(id); return all; }, []);
  return [ids.slice(0, 3), ids.slice(3, 6), ids.slice(6, 10), ids.slice(10)];
};

// In each chapter the upright lessons come first, then the same groups reversed.
// Saved progress is a list of these indexes, so new chapters may only be added at the end.
export const LESSONS = CHAPTERS.flatMap(({ key }) => [false, true].flatMap(reversed => groupsOf(key).map(cardIds => ({ chapter: key, reversed, cardIds }))))
  .map((lesson, index, all) => ({ index, n: index - all.findIndex(l => l.chapter === lesson.chapter) + 1, ...lesson }));

export const lessonsIn = chapter => LESSONS.filter(l => l.chapter === chapter);
export const nextLesson = index => (LESSONS[index + 1]?.chapter === LESSONS[index].chapter ? index + 1 : null);

// the first lesson of every chapter is open from the start
export const isOpen = (index, passedList) => !!LESSONS[index] && (LESSONS[index].n === 1 || passedList.includes(index - 1));

export const reviewIds = index => lessonsIn(LESSONS[index].chapter)
  .filter(l => l.index < index && l.reversed === LESSONS[index].reversed)
  .flatMap(l => l.cardIds);

// the cards whose upright lesson has been passed
export const learnedIds = passedList => new Set(LESSONS.filter(l => !l.reversed && passedList.includes(l.index)).flatMap(l => l.cardIds));

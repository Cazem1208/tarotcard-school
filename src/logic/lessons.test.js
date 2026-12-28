import { LESSONS, isOpen, reviewIds, nextLesson, lessonsIn, learnedIds } from './lessons';
import { CARDS } from '../data/cards';
import { SUITS } from '../data/minor';

test('lesson layout', () => {
  expect(LESSONS).toHaveLength(48);
  expect(LESSONS[0].cardIds).toEqual([0, 1, 2]);
  expect(LESSONS[7].cardIds).toEqual([21]);
  expect(LESSONS[8]).toMatchObject({ reversed: true, cardIds: [0, 1, 2] });
  expect(reviewIds(0)).toEqual([]);
  expect(reviewIds(2)).toEqual([0, 1, 2, 3, 4, 5]);
  expect(reviewIds(8)).toEqual([]);
});
test('one lesson opens at a time', () => {
  expect(isOpen(0, [])).toBe(true);
  expect(isOpen(1, [])).toBe(false);
  expect(isOpen(8, [0, 1, 2, 3, 4, 5, 6])).toBe(false);
  expect(isOpen(8, [0, 1, 2, 3, 4, 5, 6, 7])).toBe(true);
  expect(isOpen(48, [...Array(48).keys()])).toBe(false);
});
test('the Major Arcana keep the lesson numbers that saves already hold', () => {
  expect(lessonsIn('major').map(l => l.index)).toEqual([...Array(16).keys()]);
});
test('each suit is a road of its own, open from the start', () => {
  SUITS.forEach((suit, s) => {
    const first = 16 + s * 8, road = lessonsIn(suit);
    expect(road.map(l => l.index)).toEqual([...Array(8).keys()].map(i => first + i));
    expect(road.map(l => l.cardIds.length)).toEqual([3, 3, 4, 4, 3, 3, 4, 4]);
    expect([isOpen(first, []), isOpen(first + 1, []), isOpen(first + 1, [first])]).toEqual([true, false, true]);
    expect([nextLesson(first), nextLesson(first + 7)]).toEqual([first + 1, null]);
    expect(reviewIds(first)).toEqual([]);
    expect(reviewIds(first + 5)).toEqual(LESSONS[first].cardIds);
  });
  expect(nextLesson(15)).toBeNull();
});
test('passing every upright lesson means knowing all 78', () => {
  expect(learnedIds([0]).size).toBe(3);
  expect(learnedIds([8]).size).toBe(0);
  expect(learnedIds([...Array(48).keys()]).size).toBe(CARDS.length);
});

import { LESSONS, isOpen, reviewIds } from './lessons';

test('lesson layout', () => {
  expect(LESSONS).toHaveLength(16);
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
  expect(isOpen(16, [...Array(16).keys()])).toBe(false);
});

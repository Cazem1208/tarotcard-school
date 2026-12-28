import { LESSONS, reviewIds } from './lessons';
import { buildQuiz, passed, pickWrong } from './quiz';

test.each([...Array(48).keys()])('quiz %i is fair', i => {
  for (let round = 0; round < 20; round++) {
    const q = buildQuiz(i);
    expect(q).toHaveLength(5);
    for (const id of LESSONS[i].cardIds) expect(q.some(x => x.cardId === id)).toBe(true);
    for (const x of q) {
      expect(new Set(x.options).size).toBe(4);
      expect(x.options).toContain(x.cardId);
      expect([...LESSONS[i].cardIds, ...reviewIds(i)]).toContain(x.cardId);
    }
    expect(new Set(q.map(x => x.cardId + x.kind)).size).toBe(5);
  }
});
test('4 of 5 passes', () => { expect(passed(3)).toBe(false); expect(passed(4)).toBe(true); });
test('wrong answers prefer cards already seen', () => {
  expect(pickWrong(0, [0, 1, 2, 3], Math.random).sort()).toEqual([1, 2, 3]);
  const some = pickWrong(0, [0, 5], Math.random);
  expect(new Set(some).size).toBe(3);
  expect(some).toContain(5);
  expect(some).not.toContain(0);
});
test('then come cards of the same suit', () => {
  for (let i = 0; i < 20; i++) expect(pickWrong(40, [40]).every(id => id >= 36 && id < 50)).toBe(true);
});

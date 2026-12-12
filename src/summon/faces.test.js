import { CARDS } from '../data/cards';
import { getFace, faceUrl, originalUrl } from './faces';
import { summonFor } from './index';
import { stubCanvas } from '../test/fakeCtx';

beforeAll(stubCanvas);

test('every card has a picture and its 1909 original', () => {
  expect(new Set(CARDS.map(c => originalUrl(c.id))).size).toBe(22);
  expect(originalUrl(16)).toMatch(/16.*\.webp/);
  for (const c of CARDS) {
    expect(getFace(c.id)).toMatchObject({ width: 520, height: 780 });
    expect(faceUrl(c.id)).toMatch(/^data:image/);
  }
  expect(getFace(3)).toBe(getFace(3));
});
test('every card has its own summon', () => {
  expect(CARDS.every(c => summonFor(c.id))).toBe(true);
  expect(new Set(CARDS.map(c => summonFor(c.id))).size).toBe(22);
  expect(summonFor(4)).toBe(summonFor(4));
});
test('only the last few summons are kept, so phones do not run out of memory', () => {
  const first = summonFor(0);
  for (const id of [1, 2, 3]) summonFor(id);
  expect(summonFor(0)).not.toBe(first);
});

import { CARDS } from '../data/cards';
import { getFace, faceUrl, originalUrl, EMBLEMS } from './faces';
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
  expect(Object.keys(EMBLEMS)).toHaveLength(19);
  expect(getFace(3)).toBe(getFace(3));
});
test('only the three built cards have a summon', () => {
  expect(CARDS.filter(c => summonFor(c.id)).map(c => c.id)).toEqual([4, 16, 17]);
  expect(summonFor(4)).toBe(summonFor(4));
});

import { midi, part, due } from './score';

test('note names', () => {
  expect([midi('C4'), midi('A4'), midi('F#3'), midi('Bb2')]).toEqual([60, 69, 54, 46]);
});
test('a part counts beats through notes, rests and chords', () => {
  const p = part('harp', .5, 'A4:1 -:1 | C4+E4:2');
  expect(p.beats).toBe(4);
  expect(p.notes).toEqual([{ beat: 0, len: 1, midis: [69] }, { beat: 2, len: 2, midis: [60, 64] }]);
});
const score = { bpm: 60, at: 1, parts: [part('harp', .5, 'C4:1 -:1')], cues: [[.5, 'roar']], every: [[2, 3, 'drip', 7]] };
test('music loops, cues sound once and repeats come back', () => {
  const all = due(score, 0, 9);
  expect(all.filter(e => e.voice).map(e => e.at)).toEqual([1, 3, 5, 7]);
  expect(all.filter(e => e.sfx === 'roar')).toHaveLength(1);
  expect(all.filter(e => e.sfx === 'drip').map(e => [e.at, e.arg])).toEqual([[2, 7], [5, 7], [8, 7]]);
});
test('consecutive windows give every event exactly once', () => {
  const pieces = [];
  for (let u = 0; u < 20; u += .25) pieces.push(...due(score, u, u + .25));
  expect(pieces).toEqual(due(score, 0, 20));
});
import { since } from './score';

test('the picture can ask how long ago a sound was made', () => {
  const s = { cues: [[1, 'roar'], [6, 'purr']], every: [[10, 4, 'roar']] };
  expect(since(s, 'roar', .5)).toBe(Infinity);
  expect(since(s, 'roar', 3)).toBeCloseTo(2);
  expect(since(s, 'roar', 9)).toBeCloseTo(8);
  expect(since(s, 'roar', 15)).toBeCloseTo(1);
});

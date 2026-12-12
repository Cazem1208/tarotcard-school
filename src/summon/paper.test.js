import { makePiece, put } from './paper';
import { stubCanvas } from '../test/fakeCtx';

beforeAll(stubCanvas);

test('a small piece gets a small canvas, so phones keep their memory', () => {
  expect(makePiece(() => {}, 8)).toMatchObject({ width: 600, height: 900 });
  expect(makePiece(() => {}, 5, 180, 154)).toMatchObject({ width: 180, height: 154 });
});

test('a layer that only moves lands on whole pixels, which a slow phone draws far faster', () => {
  const moves = [];
  const g = { save() {}, restore() {}, rotate() {}, scale() {}, drawImage() {}, translate: (x, y) => moves.push([x, y]), globalAlpha: 1 };
  put(g, {}, { x: 0.4, y: -3.6 });
  put(g, {}, { x: 0.4, y: -3.6, a: 0.1 });
  expect(moves).toEqual([[300, 596], [300.4, 596.4]]);
});

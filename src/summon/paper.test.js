import { makePiece } from './paper';
import { stubCanvas } from '../test/fakeCtx';

beforeAll(stubCanvas);

test('a small piece gets a small canvas, so phones keep their memory', () => {
  expect(makePiece(() => {}, 8)).toMatchObject({ width: 600, height: 900 });
  expect(makePiece(() => {}, 5, 180, 154)).toMatchObject({ width: 180, height: 154 });
});

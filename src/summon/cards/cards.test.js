import { vi } from 'vitest';
import * as emperor from './emperor';
import * as tower from './tower';
import * as star from './star';
import { fakeCtx, stubCanvas } from '../../test/fakeCtx';

beforeAll(stubCanvas);
const fakeFx = () => Object.fromEntries(['sound', 'shake', 'flash', 'footing', 'spray', 'particles'].map(k => [k, vi.fn()]));

test.each([['emperor', emperor], ['tower', tower], ['star', star]])('%s runs start to finish', (_, m) => {
  const s = m.create(), fx = fakeFx();
  expect(s.settleAt).toBeGreaterThan(s.bannerAt);
  expect(s.events.every(e => e.at >= 0 && e.at <= s.settleAt)).toBe(true);
  for (let u = 0; u <= s.settleAt + 1; u += 0.05) s.draw(fakeCtx(), u, fx);
  s.events.forEach(e => e.run(fx));
  s.paintFace(fakeCtx());
  expect(fx.sound).toHaveBeenCalled();
  expect(fx.footing).toHaveBeenCalled();
});

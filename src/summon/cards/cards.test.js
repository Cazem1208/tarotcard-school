import { vi } from 'vitest';
import { fakeCtx, stubCanvas } from '../../test/fakeCtx';

beforeAll(stubCanvas);
const fakeFx = () => Object.fromEntries(['sound', 'shake', 'flash', 'footing', 'spray', 'particles'].map(k => [k, vi.fn()]));

const modules = import.meta.glob(['./*.js', '!./*.test.js'], { eager: true });

test('there are 22 summons', () => expect(Object.keys(modules)).toHaveLength(22));
test.each(Object.entries(modules))('%s runs start to finish and keeps moving', (_, m) => {
  const s = m.create(), fx = fakeFx();
  expect(s.settleAt).toBeGreaterThan(s.bannerAt);
  expect(s.events.every(e => e.at >= 0 && e.at <= s.settleAt)).toBe(true);
  for (let u = 0; u <= s.settleAt + 20; u += 0.05) s.draw(fakeCtx(), u, fx);
  s.events.forEach(e => e.run(fx));
  s.paintFace(fakeCtx());
  expect(fx.sound).toHaveBeenCalled();
  expect(fx.footing).toHaveBeenCalled();
});

import { vi } from 'vitest';
import { createSound } from './sound';
import { fakeCtx } from '../test/fakeCtx';

test('no audio is made before the first sound', () => {
  const made = vi.fn();
  globalThis.AudioContext = function () { made(); const a = { currentTime: 0, sampleRate: 100, resume() {}, destination: {} }; return new Proxy(a, { get: (t, k) => k in t ? t[k] : () => fakeCtx() }); };
  const s = createSound();
  s.setMuted(true); s.stop();
  expect(made).not.toHaveBeenCalled();
  delete globalThis.AudioContext;
});
test('a browser with no audio is silent, not broken', () => {
  const s = createSound();
  expect(() => { s.play('flip'); s.play('thunk', 0.5); s.stop(); s.dispose(); }).not.toThrow();
});

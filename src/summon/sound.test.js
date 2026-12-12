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
import { VOICES, SFX } from './audio/instruments';
import { createKit } from './audio/instruments';

const fakeAudio = () => new Proxy({ currentTime: 0, sampleRate: 100, destination: {}, createBuffer: (c, len) => ({ getChannelData: () => new Float32Array(len) }) }, { get: (t, k) => (k in t ? t[k] : () => fakeCtx()) });

test('every instrument and effect can be built', () => {
  const kit = createKit(fakeAudio(), fakeCtx());
  for (const voice of Object.values(VOICES)) voice(kit, 60, 0, 1, .5);
  for (const effect of Object.values(SFX)) effect(kit, 0, effect === SFX.chime ? [440] : undefined);
});
test('the score is prepared once, a little ahead of the picture', () => {
  const heard = vi.spyOn(SFX, 'roar').mockImplementation(() => {});
  const s = createSound({ context: fakeAudio() });
  s.load({ bpm: 60, cues: [[1, 'roar']] });
  for (let u = 0; u < 3; u += .016) s.advance(u);
  expect(heard).toHaveBeenCalledTimes(1);
  s.rewind(); for (let u = 0; u < 3; u += .016) s.advance(u);
  expect(heard).toHaveBeenCalledTimes(2);
  s.rewind(10); s.advance(10);
  expect(heard).toHaveBeenCalledTimes(2);
  heard.mockRestore();
});
// phones only allow sound that a tap has unlocked, so every card has to use the same context
test('all sounds share one audio context, which stays open', () => {
  const made = vi.fn(), closed = vi.fn();
  globalThis.AudioContext = function () { made(); return new Proxy({ currentTime: 0, sampleRate: 100, destination: {}, resume() {}, close: closed, createBuffer: (c, len) => ({ getChannelData: () => new Float32Array(len) }) }, { get: (t, k) => (k in t ? t[k] : () => fakeCtx()) }); };
  const first = createSound(), second = createSound();
  first.unlock(); first.dispose(); second.unlock();
  expect(made).toHaveBeenCalledTimes(1);
  expect(closed).not.toHaveBeenCalled();
  delete globalThis.AudioContext;
});

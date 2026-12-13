import { render, act } from '@testing-library/react';
import { vi } from 'vitest';
import { Reading } from './Reading';
import { TOPICS, shuffle } from '../logic/reading';
import { stubCanvas } from '../test/fakeCtx';

const heard = vi.hoisted(() => ({ advance: 0 }));
vi.mock('../summon/sound', () => ({
  createSound: () => ({ load() {}, unlock() {}, advance() { heard.advance++; }, play() {}, setMuted() {}, dispose() {}, rewind() {}, stop() {} }),
}));
beforeAll(stubCanvas);

test("coming back to a reading brings the table's tune back", () => {
  vi.useFakeTimers();
  const memory = { reading: { step: 'draw', topic: TOPICS[0], question: 'q', spreadKey: 'time', reversals: true, deck: shuffle(() => .5), taken: [], turned: [], looking: null } };
  render(<Reading save={{ passed: [], settings: { mute: false, lessShake: true } }} onSave={vi.fn()} memory={memory} />);
  act(() => { vi.advanceTimersByTime(1000); });
  expect(heard.advance).toBeGreaterThan(0);
  vi.useRealTimers();
});

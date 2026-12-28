import { SCORES } from './scores';
import { SFX, VOICES } from './instruments';
import { CARDS } from '../../data/cards';

test('every card has its own soundtrack', () => {
  expect(CARDS.every(c => SCORES[c.id])).toBe(true);
  expect(new Set(CARDS.map(c => JSON.stringify(SCORES[c.id]))).size).toBe(CARDS.length);
});
test.each(Object.entries(SCORES))('card %s: parts line up and every sound exists', (_, s) => {
  const longest = Math.max(...s.parts.map(p => p.beats));
  for (const p of s.parts) {
    expect(VOICES[p.voice]).toBeTruthy();
    expect(longest % p.beats).toBe(0);
    expect([p.voice, p.beats]).toEqual([p.voice, longest]);
    expect(p.notes.every(n => n.len > 0 && n.midis.every(Number.isFinite))).toBe(true);
  }
  for (const [, name] of s.cues) expect([name, !!SFX[name]]).toEqual([name, true]);
  for (const [, gap, name] of s.every) { expect([name, !!SFX[name]]).toEqual([name, true]); expect(gap).toBeGreaterThan(.5); }
});

import { loadSave, writeSave } from './save';

const fresh = { passed: [], daily: null, journal: [], settings: { lang: 'en', mute: false, lessShake: false } };
const fake = v => ({ getItem: () => v, setItem() {} });
const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); } };

test.each([null, 'not json', '5', 'null', '{"passed":"x"}'])('junk %s gives a fresh save', v => {
  expect(loadSave(fake(v))).toEqual(fresh);
});
test('blocked storage never throws', () => {
  expect(loadSave(broken)).toEqual(fresh);
  expect(writeSave(broken, fresh)).toBe(false);
  expect(loadSave(undefined)).toEqual(fresh);
});
test('round trip', () => {
  let held; const s = { getItem: () => held, setItem: (_, v) => { held = v; } };
  const save = { passed: [0, 1], daily: { day: '2026-12-28', id: 40, reversed: true }, journal: [{ at: 5, topic: 'love', question: 'q', spread: 'one', cards: [{ id: 77, reversed: false }], note: 'n' }], settings: { lang: 'zh', mute: true, lessShake: true } };
  expect(writeSave(s, save)).toBe(true);
  expect(loadSave(s)).toEqual(save);
});
test('a save from before the full deck still opens, and broken parts are left out', () => {
  const old = JSON.stringify({ passed: [0, 1, 8], settings: { lang: 'zh', mute: true, lessShake: true } });
  expect(loadSave(fake(old))).toMatchObject({ passed: [0, 1, 8], daily: null, journal: [], settings: { lang: 'zh' } });
  const odd = JSON.stringify({ daily: { day: 'x', id: 99 }, journal: [null, { at: 1, cards: [] }, { at: 2, cards: [{ id: 500 }] }, { at: 3, cards: [{ id: 3 }] }] });
  expect(loadSave(fake(odd))).toMatchObject({ daily: null, journal: [{ at: 3, cards: [{ id: 3, reversed: false }], note: '' }] });
});

import { loadSave, writeSave } from './save';

const fresh = { passed: [], settings: { lang: 'en', mute: false, lessShake: false } };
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
  const save = { passed: [0, 1], settings: { lang: 'zh', mute: true, lessShake: true } };
  expect(writeSave(s, save)).toBe(true);
  expect(loadSave(s)).toEqual(save);
});

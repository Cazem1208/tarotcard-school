const KEY = 'tarot.v1';

export function loadSave(storage) {
  const calm = !!globalThis.window?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let held = null;
  try { held = JSON.parse(storage.getItem(KEY)); } catch { /* blocked or junk: start fresh */ }
  return {
    passed: Array.isArray(held?.passed) ? held.passed.filter(Number.isInteger) : [],
    settings: {
      lang: held?.settings?.lang === 'zh' ? 'zh' : 'en',
      mute: held?.settings?.mute === true,
      lessShake: typeof held?.settings?.lessShake === 'boolean' ? held.settings.lessShake : calm,
    },
  };
}

export function writeSave(storage, save) {
  try { storage.setItem(KEY, JSON.stringify(save)); return true; } catch { return false; }
}

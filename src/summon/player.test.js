import { vi } from 'vitest';
import { createPlayer, dueEvents } from './player';
import { fakeCtx, stubCanvas } from '../test/fakeCtx';

let time, pending, ids, sound, p, events;
const raf = fn => { pending.set(++ids, fn); return ids; };
const caf = id => pending.delete(id);
const step = ms => {
  for (let left = ms; left > 0; left -= 16) {
    time += 16;
    const due = [...pending.values()]; pending.clear(); due.forEach(f => f(time));
  }
};
const summon = () => ({ bannerAt: 1, settleAt: 2.5, events, draw() {} });
const make = (extra = {}) => createPlayer({ getContext: () => fakeCtx() }, {
  card: { id: 16, numeral: 'XVI', name: 'The Tower', keywords: ['a', 'b', 'c'] },
  summon: summon(), face: {}, settings: { mute: false, lessShake: false }, sound, now: () => time, raf, caf, ...extra,
});
beforeAll(stubCanvas);
beforeEach(() => {
  time = 0; pending = new Map(); ids = 0;
  sound = { play: vi.fn(), setMuted: vi.fn(), stop: vi.fn(), dispose: vi.fn(), advance: vi.fn(), rewind: vi.fn(), unlock: vi.fn(), pause: vi.fn(), resume: vi.fn() };
  events = [{ at: 0, run: fx => fx.sound('unfold') }, { at: 1, run: fx => fx.sound('slam') }];
  p = make();
});

test('late events are dropped, not stacked', () => {
  const ev = [{ at: 0 }, { at: 1 }, { at: 3 }], fired = new Set();
  expect(dueEvents(ev, fired, 3.1)).toEqual([ev[2]]);
  expect(dueEvents(ev, fired, 3.2)).toEqual([]);
});
test('the summon bursts out 1.5 seconds after the tap', () => {
  p.play(); step(1400); expect(p.phase()).toBe('flip');
  step(200); expect(p.phase()).toBe('act');
});
test('goes back, flip, act, done, with each sound once', () => {
  expect(p.phase()).toBe('back');
  p.play(); expect(p.phase()).toBe('flip');
  step(2500); expect(p.phase()).toBe('act');
  step(3000); expect(p.phase()).toBe('done');
  expect(sound.play.mock.calls.map(c => c[0])).toEqual(['flip', 'reveal', 'unfold', 'slam']);
});
test('a phone locked mid-summon wakes without a pile of sounds', () => {
  p.play(); step(100); sound.play.mockClear();
  time += 60000; step(16);
  expect(sound.play.mock.calls.map(c => c[0])).not.toContain('slam');
  expect(p.phase()).toBe('done');
});
test('one loop however often play is tapped', () => {
  p.play(); p.play(); p.play();
  expect(pending.size).toBe(1);
});
test('destroy stops the loop and the sound', () => {
  p.play(); sound.stop.mockClear(); p.destroy();
  expect(pending.size).toBe(0);
  expect(sound.stop).toHaveBeenCalled();
  p.play(); expect(pending.size).toBe(0);
});
test('skip goes to the end without sound', () => {
  p.play(); sound.play.mockClear(); p.skip(); step(16);
  expect(p.phase()).toBe('done');
  expect(sound.play).not.toHaveBeenCalled();
});
test('mute reaches the sound, also mid-summon', () => {
  p.setSettings({ mute: true, lessShake: false });
  expect(sound.setMuted).toHaveBeenLastCalledWith(true);
});
test('card without a summon still flips, finishes and then rests', () => {
  p = make({ summon: null }); p.play(); step(1500);
  expect(p.phase()).toBe('done');
  step(1500);
  expect(pending.size).toBe(0);
});

test('the picture keeps moving after the show has finished', () => {
  p.play(); step(60000);
  expect(p.phase()).toBe('done');
  expect(pending.size).toBe(1);
});
test('pause freezes the show and resume carries on from the same moment', () => {
  p.play(); step(2500);
  p.pause();
  expect(p.paused()).toBe(true);
  expect(pending.size).toBe(0);
  expect(sound.pause).toHaveBeenCalled(); // the music is held, not cut off
  time += 60000;
  expect(p.phase()).toBe('act');
  p.setVisible(false); p.setVisible(true);
  expect(pending.size).toBe(0);
  p.resume();
  expect(sound.resume).toHaveBeenCalled();
  expect(pending.size).toBe(1);
  expect(p.phase()).toBe('act');
});
test('play starts again from the card back, also while paused', () => {
  p.play(); step(6000); p.pause(); p.play();
  expect(p.paused()).toBe(false);
  expect(p.phase()).toBe('flip');
  expect(pending.size).toBe(1);
});
test('nothing is redrawn while the card is scrolled out of sight', () => {
  p.play(); step(100);
  p.setVisible(false);
  expect(pending.size).toBe(0);
  p.setVisible(true);
  expect(pending.size).toBe(1);
  p.destroy(); p.setVisible(true);
  expect(pending.size).toBe(0);
});
test('the soundtrack follows the summon clock', () => {
  p.play(); step(1300);
  expect(sound.advance).not.toHaveBeenCalled(); // the card is still turning and trembling
  step(1200);
  expect(sound.advance.mock.calls.at(-1)[0]).toBeCloseTo(1, 1);
});
test('skipping starts the music at the finished picture', () => {
  p.skip(); step(16);
  expect(sound.unlock).toHaveBeenCalled(); // inside the tap, or phones block the audio
  expect(sound.rewind).toHaveBeenLastCalledWith(3.2);
  expect(sound.advance.mock.calls.at(-1)[0]).toBeGreaterThanOrEqual(3.2);
});
test('says when the show is over, once, after a short breath', () => {
  const onFinished = vi.fn();
  p = make({ onFinished, hold: 1 });
  p.play(); step(4000 + 500); expect(onFinished).not.toHaveBeenCalled();
  step(700); expect(onFinished).toHaveBeenCalledTimes(1);
  step(3000); expect(onFinished).toHaveBeenCalledTimes(1);
});
test('a paused show is not over, and a replay counts again', () => {
  const onFinished = vi.fn();
  p = make({ onFinished, hold: 1 });
  p.play(); step(1000); p.pause(); step(20000); expect(onFinished).not.toHaveBeenCalled();
  p.resume(); step(6000); expect(onFinished).toHaveBeenCalledTimes(1);
  p.play(); step(7000); expect(onFinished).toHaveBeenCalledTimes(2);
});
test('skipping to the end still moves on after the breath', () => {
  const onFinished = vi.fn();
  p = make({ onFinished, hold: 1 });
  p.play(); p.skip(); step(1500);
  expect(onFinished).toHaveBeenCalledTimes(1);
});

// the whole card jolts as its scene bursts out, the same for every card
const shaken = (extra = {}) => {
  const canvas = { getContext: () => fakeCtx(), style: { translate: '' } };
  const player = createPlayer(canvas, {
    card: { id: 1, numeral: 'I', name: 'The Magician', keywords: ['a', 'b', 'c'] },
    summon: summon(), face: {}, settings: { mute: false, lessShake: false }, sound, now: () => time, raf, caf, ...extra,
  });
  const offsets = ms => { const seen = []; for (let t = 0; t < ms; t += 16) { step(16); seen.push(canvas.style.translate); } return seen; };
  return { canvas, player, offsets };
};
const size = v => (v ? Math.hypot(...v.split(' ').map(parseFloat)) : 0);

test('the card trembles after it turns over, then snaps hard and settles', () => {
  const { player, offsets } = shaken();
  player.play();
  expect(offsets(650).every(v => !v)).toBe(true); // still while it turns over
  const tremble = offsets(750).map(size);           // 0.7s to 1.4s: faint and building
  expect(Math.max(...tremble)).toBeGreaterThan(1);
  expect(Math.max(...tremble)).toBeLessThan(5);
  expect(Math.max(...tremble.slice(-12))).toBeGreaterThan(Math.max(...tremble.slice(0, 12)));
  const burst = offsets(450).map(size);             // the burst itself
  expect(Math.max(...burst)).toBeGreaterThan(10);
  expect(Math.max(...burst)).toBeLessThan(20);
  expect(offsets(900).at(-1)).toBe('');
});
test('it shakes again on replay', () => {
  const { player, offsets } = shaken();
  player.play(); offsets(3000);
  player.play();
  expect(Math.max(...offsets(1900).map(size))).toBeGreaterThan(10);
});
test('less shaking means no shake, even if chosen part way through', () => {
  const calm = shaken({ settings: { mute: false, lessShake: true } });
  calm.player.play();
  expect(calm.offsets(2500).every(v => !v)).toBe(true);
  const { canvas, player, offsets } = shaken();
  player.play(); offsets(1700);
  player.setSettings({ mute: false, lessShake: true }); offsets(32);
  expect(canvas.style.translate).toBe('');
});
test('pausing or skipping never leaves the card sitting off centre', () => {
  const { canvas, player, offsets } = shaken();
  player.play(); offsets(1700);
  player.pause(); expect(canvas.style.translate).toBe('');
  player.resume(); offsets(32);
  player.skip(); expect(canvas.style.translate).toBe('');
});

test('the burst flashes and throws a ring and paper scraps, only once the card has burst', () => {
  const ctx = fakeCtx(); const seen = [];
  const spy = new Proxy(ctx, { get: (t, k) => typeof t[k] === 'function' ? (...a) => { seen.push(String(k)); return t[k](...a); } : t[k] });
  const player = createPlayer({ getContext: () => spy, style: { translate: '' } }, {
    card: { id: 1, numeral: 'I', name: 'The Magician', keywords: ['a', 'b', 'c'] },
    summon: summon(), face: {}, settings: { mute: false, lessShake: false }, sound, now: () => time, raf, caf,
  });
  seen.length = 0; player.play(); step(1400);
  expect(seen).not.toContain('ellipse');
  seen.length = 0; step(250);
  expect(seen).toContain('ellipse');
});

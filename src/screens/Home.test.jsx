import { render, screen, fireEvent, act } from '@testing-library/react';
import { vi } from 'vitest';
import { Home } from './Home';
import { HOME } from '../summon/audio/home';
import { SFX } from '../summon/audio/instruments';
import { stubCanvas } from '../test/fakeCtx';

// record what each sound is asked to do
const made = vi.hoisted(() => []);
vi.mock('../summon/sound', () => ({
  createSound: () => {
    const sound = Object.fromEntries(['play', 'unlock', 'load', 'advance', 'rewind', 'setMuted', 'stop', 'dispose'].map(k => [k, vi.fn()]));
    made.push(sound);
    return sound;
  },
}));
const tune = () => made.find(s => s.load.mock.calls.length);
const played = () => made.flatMap(s => s.play.mock.calls.map(c => c[0]));

beforeAll(stubCanvas);
beforeEach(() => { vi.useFakeTimers(); made.forEach(s => Object.values(s).forEach(f => f.mockClear())); });
afterEach(() => vi.useRealTimers());
const save = { passed: [], settings: { mute: false, lessShake: false } };
const show = (onSave = vi.fn()) => render(<Home save={save} onSave={onSave} />);
const wait = () => act(() => { vi.advanceTimersByTime(1000); });

test('the music waits for the first tap, because browsers block it until then', () => {
  show(); wait();
  expect(tune().load).toHaveBeenCalledWith(HOME);
  expect(tune().advance).not.toHaveBeenCalled();
  expect(screen.getByText('Tap anywhere to start the music')).toBeTruthy();
  fireEvent.pointerDown(window); wait();
  expect(tune().advance).toHaveBeenCalled();
  expect(screen.queryByText('Tap anywhere to start the music')).toBeNull();
});
test('leaving the page ends the music', () => {
  const page = show();
  page.unmount();
  expect(tune().dispose).toHaveBeenCalled();
});
test.each([[/Card library/, 'deck'], [/Ask the Stars/, 'shuffle'], [/Lessons/, 'page'], [/See Strength/, 'flip']])('%s has its own sound', (name, sound) => {
  show();
  fireEvent.click(screen.getByRole('link', { name }));
  expect(played()).toContain(sound);
});
test('the mute choice is saved', () => {
  const onSave = vi.fn();
  show(onSave);
  fireEvent.click(screen.getByRole('button', { name: 'Mute' }));
  expect(onSave).toHaveBeenCalledWith({ ...save, settings: { ...save.settings, mute: true } });
});
test('the tune loops evenly and only uses sounds that exist', () => {
  expect(new Set(HOME.parts.map(p => p.beats)).size).toBe(1);
  for (const [, , name] of HOME.every) expect(SFX[name]).toBeTruthy();
});

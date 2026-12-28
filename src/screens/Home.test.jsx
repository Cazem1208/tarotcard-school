import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { Home } from './Home';
import { HOME_TRACK } from '../data/tracks';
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
const heard = vi.hoisted(() => ({ calls: [], playing: false }));
vi.mock('../components/useTrack', () => ({ useTrack: (...args) => { heard.calls.push(args); return heard.playing; } }));
const played = () => made.flatMap(s => s.play.mock.calls.map(c => c[0]));

beforeAll(stubCanvas);
beforeEach(() => { vi.useFakeTimers(); made.forEach(s => Object.values(s).forEach(f => f.mockClear())); });
afterEach(() => vi.useRealTimers());
const save = { passed: [], settings: { mute: false, lessShake: false } };
const show = (onSave = vi.fn()) => render(<Home save={save} onSave={onSave} />);

test('plays its own track, and says so while the browser waits for a tap', () => {
  const page = show();
  expect(heard.calls.at(-1).slice(0, 2)).toEqual([HOME_TRACK, false]);
  expect(screen.getByText('Tap anywhere to start the music')).toBeTruthy();
  page.unmount();
  heard.playing = true; show(); heard.playing = false;
  expect(screen.queryByText('Tap anywhere to start the music')).toBeNull();
});
test('credits the composer, as the licence asks', () => {
  show();
  expect(screen.getByText(/Frost Waltz.*Gymnopedie No. 1/).textContent).toContain('Kevin MacLeod');
  expect(screen.getByRole('link', { name: 'CC BY 4.0' }).getAttribute('href')).toContain('creativecommons.org/licenses/by/4.0');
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

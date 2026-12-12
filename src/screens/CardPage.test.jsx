import { vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CardPage } from './CardPage';
import { CARDS } from '../data/cards';
import { originalUrl } from '../summon/faces';
import { stubCanvas } from '../test/fakeCtx';

const fresh = { passed: [], settings: { mute: false, lessShake: false } };
let onSave;
beforeAll(stubCanvas);
beforeEach(() => { onSave = vi.fn(); });
const show = (id = 16) => render(<CardPage id={id} save={fresh} onSave={onSave} />);

test('upright shows first, the rest opens on tap', () => {
  show();
  expect(screen.getByRole('heading', { name: /The Tower/ })).toBeTruthy();
  expect(screen.getByText(CARDS[16].upright)).toBeTruthy();
  for (const t of ['Reversed', 'Symbols', 'Love', 'Work', 'Money'])
    expect(screen.getByText(t).closest('details').open).toBe(false);
});
const page = () => document.querySelector('.card-page');
test('the 1909 original is beside the card and expands on tap', () => {
  show();
  const img = screen.getByRole('img', { name: '1909 original of The Tower' });
  expect(img.getAttribute('src')).toBe(originalUrl(16));
  expect(screen.getByText(/drawn by Pamela Colman Smith/)).toBeTruthy();
  const button = img.closest('button');
  fireEvent.click(button);
  expect(page().dataset.focus).toBe('original');
  expect(button.getAttribute('aria-expanded')).toBe('true');
  fireEvent.click(button); expect(page().dataset.focus).toBe('none');
});
test('the description expands and stays expanded while it is read', () => {
  show();
  fireEvent.click(screen.getByText(CARDS[16].upright));
  expect(page().dataset.focus).toBe('text');
  fireEvent.click(screen.getByText('Love'));
  expect(page().dataset.focus).toBe('text');
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(page().dataset.focus).toBe('none');
});
test('tapping our card summons and expands it, tapping again shrinks it', () => {
  show();
  const canvas = document.querySelector('canvas');
  fireEvent.click(canvas);
  expect(page().dataset.focus).toBe('card');
  expect(screen.getByRole('button', { name: 'Replay' })).toBeTruthy();
  fireEvent.click(canvas);
  expect(page().dataset.focus).toBe('none');
});
test('the show can be paused, resumed and replayed', () => {
  show();
  expect(screen.getByRole('button', { name: 'Pause' }).disabled).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Play' }));
  fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
  fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
  fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
  fireEvent.click(screen.getByRole('button', { name: 'Replay' }));
  expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy();
});
test('the show is paused while the card is scrolled away', () => {
  let report;
  globalThis.IntersectionObserver = class { constructor(f) { report = f; } observe() {} disconnect() {} };
  const cancel = vi.spyOn(window, 'cancelAnimationFrame');
  show();
  fireEvent.click(screen.getByRole('button', { name: 'Play' }));
  cancel.mockClear();
  report([{ isIntersecting: false }]);
  expect(cancel).toHaveBeenCalled();
  cancel.mockRestore(); delete globalThis.IntersectionObserver;
});
test('mute is saved', () => {
  show();
  fireEvent.click(screen.getByRole('button', { name: 'Mute' }));
  expect(onSave).toHaveBeenCalledWith({ passed: [], settings: { mute: true, lessShake: false } });
});
test('has the show buttons and links to the neighbours', () => {
  show(0);
  for (const name of ['Play', 'Pause', 'Skip', 'Less shaking', 'Mute']) expect(screen.getByRole('button', { name })).toBeTruthy();
  expect(screen.getByRole('link', { name: /The Magician/ }).getAttribute('href')).toBe('#/card/1');
  expect(screen.queryByRole('link', { name: /The World/ })).toBeNull();
});
// the browser can report one last resize after the page has already gone
test('a late resize report after leaving is ignored', () => {
  let report;
  globalThis.ResizeObserver = class { constructor(f) { report = f; } observe() {} disconnect() {} };
  render(<CardPage id={0} save={{ passed: [], settings: { mute: true, lessShake: true } }} onSave={() => {}} />).unmount();
  delete globalThis.ResizeObserver;
  expect(() => report()).not.toThrow();
});

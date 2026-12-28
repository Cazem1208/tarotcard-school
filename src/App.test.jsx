import { render, screen, act } from '@testing-library/react';
import { App } from './App';
import { stubCanvas } from './test/fakeCtx';

beforeAll(stubCanvas);

test('home leads to the library and the lessons, games are coming soon', () => {
  render(<App />);
  expect(screen.getByRole('link', { name: /Card library/ }).getAttribute('href')).toBe('#/library');
  expect(screen.getByRole('link', { name: /A few cards at a time/ }).getAttribute('href')).toBe('#/lessons');
  expect(screen.getByRole('link', { name: /Shuffle, cut and draw/ }).getAttribute('href')).toBe('#/reading');
  expect(screen.getAllByText(/coming soon/)).toHaveLength(2);
});
test('library shows all 78', () => {
  location.hash = '#/library';
  render(<App />);
  expect(document.querySelectorAll('.library li')).toHaveLength(78);
  expect(screen.getAllByRole('link', { name: /^(0|[IVX]+) / })).toHaveLength(22);
});
test('follows the address when it changes', () => {
  render(<App />);
  act(() => { location.hash = '#/library'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
  expect(screen.getByRole('heading', { name: 'Card library' })).toBeTruthy();
});
test('opens even when the browser blocks storage', () => {
  const real = Object.getOwnPropertyDescriptor(window, 'localStorage');
  Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new Error('blocked'); } });
  try {
    render(<App />);
    expect(screen.getByRole('link', { name: /Card library/ })).toBeTruthy();
  } finally {
    Object.defineProperty(window, 'localStorage', real);
  }
});

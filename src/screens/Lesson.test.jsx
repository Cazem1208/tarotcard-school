import { vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Lesson } from './Lesson';
import { Lessons } from './Lessons';
import { CARDS } from '../data/cards';
import { stubCanvas } from '../test/fakeCtx';

const fresh = { passed: [], settings: { mute: false, lessShake: false } };
let onSave;
beforeAll(stubCanvas);
beforeEach(() => { onSave = vi.fn(); });

const click = name => fireEvent.click(screen.getByRole('button', { name }));
const start = (id, save = fresh, rng) => {
  render(<Lesson id={id} save={save} onSave={onSave} rng={rng} />);
  click('Start quiz');
};
function answer(right) {
  for (let i = 0; i < 5; i++) {
    const q = screen.getByTestId('question'), id = Number(q.dataset.cardId);
    const names = screen.getAllByTestId('option').map(b => b.textContent);
    click(i < right ? CARDS[id].name : names.find(n => n !== CARDS[id].name));
    click('Next');
  }
}

test('4 right saves the lesson', () => { start(0); answer(4); expect(onSave).toHaveBeenCalledWith({ ...fresh, passed: [0] }); });
test('3 right does not, and offers a retry', () => {
  start(0); answer(3);
  expect(onSave).not.toHaveBeenCalled();
  click('Try again');
  expect(screen.getByTestId('question')).toBeTruthy();
});
test('passing twice keeps one entry', () => { start(0, { ...fresh, passed: [0] }); answer(5); expect(onSave).not.toHaveBeenCalled(); });
test('a wrong answer shows the right one first', () => {
  start(0);
  const id = Number(screen.getByTestId('question').dataset.cardId);
  const wrong = screen.getAllByTestId('option').map(b => b.textContent).find(n => n !== CARDS[id].name);
  click(wrong);
  expect(screen.getByRole('status').textContent).toContain(CARDS[id].name);
});
test('the learn step shows the new cards with their originals', () => {
  render(<Lesson id={0} save={fresh} onSave={onSave} />);
  for (const id of [0, 1, 2]) {
    expect(screen.getByRole('heading', { name: new RegExp(CARDS[id].name) })).toBeTruthy();
    expect(screen.getByRole('img', { name: `1909 original of ${CARDS[id].name}` })).toBeTruthy();
    expect(screen.getByText(CARDS[id].journey)).toBeTruthy();
  }
});
test.each([[0], [8]])('quiz %i never shows an original or names the card in the question', id => {
  start(id);
  for (let i = 0; i < 5; i++) {
    const q = screen.getByTestId('question'), card = CARDS[Number(q.dataset.cardId)];
    expect(q.innerHTML).not.toContain(card.name);
    expect(screen.queryByRole('img', { name: /1909/ })).toBeNull();
    fireEvent.click(screen.getAllByTestId('option')[0]);
    click('Next');
  }
});
test('locked lessons are shown as locked, not linked', () => {
  render(<Lessons save={{ ...fresh, passed: [0] }} />);
  expect(document.querySelectorAll('.lessons ol a')).toHaveLength(2);
  expect(screen.getAllByText('Locked')).toHaveLength(14);
});
test.each([[8], [15]])('reversed lesson %i shows every picture upright', id => {
  render(<Lesson id={id} save={fresh} onSave={onSave} />);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('reversed');
  expect(document.querySelectorAll('img.turned')).toHaveLength(0);
  click('Start quiz');
  for (let i = 0; i < 5; i++) {
    expect(document.querySelectorAll('img.turned')).toHaveLength(0);
    if (document.querySelector('.question img')) expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Which card is this?');
    fireEvent.click(screen.getAllByTestId('option')[0]);
    click('Next');
  }
});
test.each([[15], [23], [47]])('lesson %i, the last of its part, does not promise another', id => {
  start(id); answer(5);
  expect(screen.queryByText(/next lesson is open/)).toBeNull();
  expect(screen.getByText('Passed. That was the last lesson on the road.')).toBeTruthy();
});
test('Escape closes an enlarged original', () => {
  render(<Lesson id={0} save={fresh} onSave={onSave} />);
  const button = screen.getByRole('img', { name: `1909 original of ${CARDS[0].name}` }).closest('button');
  fireEvent.click(button);
  expect(button.getAttribute('aria-expanded')).toBe('true');
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(button.getAttribute('aria-expanded')).toBe('false');
});
test('number keys answer', () => {
  start(16);
  const id = Number(screen.getByTestId('question').dataset.cardId);
  const at = screen.getAllByTestId('option').findIndex(b => b.textContent === CARDS[id].name);
  fireEvent.keyDown(window, { key: String(at + 1) });
  expect(screen.getByRole('status').textContent).toBe('Correct.');
  fireEvent.keyDown(window, { key: '1' }); // a second press changes nothing
  expect(screen.getByRole('status').textContent).toBe('Correct.');
});
test('each part of the deck shows its own lessons and how far she is', () => {
  render(<Lessons save={{ ...fresh, passed: [24] }} chapter="cups" />);
  expect(document.querySelectorAll('.lessons ol li')).toHaveLength(8);
  expect(screen.getByRole('link', { name: /^Cups/ }).textContent).toContain('1/8');
  expect(screen.getByText('Passed')).toBeTruthy();
});

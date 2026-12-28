import { StrictMode } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { Chat } from './Chat';

const URL = 'https://chat.example/';
const card = (position, name, reversed = false) => ({ position, name, reversed, keywords: ['k'], meaning: 'm' });
const reading = { topic: 'Love', question: 'How are we?', spread: 'Past, present, future', cards: [card('Past', 'The Fool'), card('Present', 'The Tower', true), card('Future', 'The Star')] };
const ok = (text = 'Here is your reading.', left = 14) => new Response(JSON.stringify({ text, left }), { status: 200 });
const status = (code, error) => new Response(JSON.stringify({ error }), { status: code });
const fetcher = (...replies) => { const f = vi.fn(async () => replies.shift() ?? ok('more', 13)); return f; };
const bodyOf = (f, n) => JSON.parse(f.mock.calls[n][1].body);
const show = (f, over = {}) => render(<Chat reading={reading} signature="s1" store={{}} url={URL} fetchImpl={f} start {...over} />);

test('waits for her to press the button, then answers the question she chose', async () => {
  const f = fetcher(ok('Your Fool is a fresh start.'));
  show(f, { start: false });
  expect(screen.getByText('How are we?')).toBeTruthy();
  expect(screen.queryByLabelText('Your question')).toBeNull();
  await new Promise(r => setTimeout(r, 20));
  expect(f).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'AI reading' }));
  expect(await screen.findByText('Your Fool is a fresh start.')).toBeTruthy();
  expect(f).toHaveBeenCalledTimes(1);
  expect(bodyOf(f, 0).reading.question).toBe('How are we?');
  expect(screen.queryByRole('button', { name: 'AI reading' })).toBeNull();
  expect(screen.getByLabelText('Your question')).toBeTruthy();
});

test('asks once when she pressed the button beside her cards', async () => {
  const f = fetcher(ok('Your Fool is a fresh start.'));
  show(f);
  expect(screen.getByText('Reading your cards…')).toBeTruthy();
  expect(await screen.findByText('Your Fool is a fresh start.')).toBeTruthy();
  expect(f).toHaveBeenCalledTimes(1);
  expect(bodyOf(f, 0).messages).toEqual([]);
  expect(bodyOf(f, 0).reading.topic).toBe('Love');
});

test('asks only once even when React runs the effect twice', async () => {
  const f = fetcher(ok());
  render(<StrictMode><Chat reading={reading} signature="s1" store={{}} url={URL} fetchImpl={f} start /></StrictMode>);
  await screen.findByText('Here is your reading.');
  expect(f).toHaveBeenCalledTimes(1);
});

test('does not ask again when it comes back with the same cards', async () => {
  const f = fetcher(ok('First reading.'));
  const store = {};
  const first = show(f, { store });
  await screen.findByText('First reading.');
  first.unmount();
  show(f, { store });
  expect(screen.getByText('First reading.')).toBeTruthy();
  expect(f).toHaveBeenCalledTimes(1);
});

test('comes back to a reading that was still being written', async () => {
  let release;
  const f = vi.fn(() => new Promise(r => { release = () => r(ok('Late reading.')); }));
  const store = {};
  const first = show(f, { store });
  first.unmount();
  show(f, { store });
  expect(f).toHaveBeenCalledTimes(1);
  release();
  expect(await screen.findByText('Late reading.')).toBeTruthy();
});

test('asks again for a new reading with different cards', async () => {
  const f = fetcher(ok('Old one.'), ok('New one.'));
  const store = {};
  const first = show(f, { store });
  await screen.findByText('Old one.');
  first.unmount();
  show(f, { store, signature: 's2' });
  expect(await screen.findByText('New one.')).toBeTruthy();
  expect(screen.queryByText('Old one.')).toBeNull();
  expect(f).toHaveBeenCalledTimes(2);
});

test('an answer to an old reading never lands in a new one', async () => {
  let release;
  const slow = vi.fn(() => new Promise(r => { release = () => r(ok('Answer for the old cards.')); }));
  const store = {};
  const first = show(slow, { store });
  first.unmount();
  show(fetcher(ok('Answer for the new cards.')), { store, signature: 's2' });
  await screen.findByText('Answer for the new cards.');
  release();
  await new Promise(r => setTimeout(r, 20));
  expect(screen.queryByText('Answer for the old cards.')).toBeNull();
});

test('sends a follow-up with the earlier messages', async () => {
  const f = fetcher(ok('Opening.'), ok('Because of the Tower.', 13));
  show(f);
  await screen.findByText('Opening.');
  fireEvent.change(screen.getByLabelText('Your question'), { target: { value: 'Why the Tower?' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect(await screen.findByText('Because of the Tower.')).toBeTruthy();
  expect(bodyOf(f, 1).messages).toEqual([{ role: 'assistant', content: 'Opening.' }, { role: 'user', content: 'Why the Tower?' }]);
  expect(screen.getByText('Why the Tower?')).toBeTruthy();
});

test('shows how many are left', async () => {
  show(fetcher(ok('x', 14)));
  expect(await screen.findByText('14 left today')).toBeTruthy();
});

test('the limit disables the box and keeps the written reading', async () => {
  show(fetcher(status(429, 'limit')));
  expect(await screen.findByText(/used today's messages/)).toBeTruthy();
  expect(screen.queryByLabelText('Your question')).toBeNull();
  expect(screen.getByText(/written reading above is still yours/)).toBeTruthy();
});

test('busy shows try again and retrying works', async () => {
  const f = fetcher(status(503, 'busy'), ok('Back again.'));
  show(f);
  expect(await screen.findByText(/stars are quiet right now/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Back again.')).toBeTruthy();
  expect(f).toHaveBeenCalledTimes(2);
  expect(bodyOf(f, 1).messages).toEqual([]);
});

test('a failed follow-up is retried with the same question', async () => {
  const f = fetcher(ok('Opening.'), status(503, 'busy'), ok('Answer.'));
  show(f);
  await screen.findByText('Opening.');
  fireEvent.change(screen.getByLabelText('Your question'), { target: { value: 'Why?' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
  await screen.findByText('Answer.');
  expect(bodyOf(f, 2).messages).toEqual(bodyOf(f, 1).messages);
});

test('renders nothing without a url', () => {
  const f = fetcher();
  const { container } = show(f, { url: '' });
  expect(container.innerHTML).toBe('');
  expect(f).not.toHaveBeenCalled();
});

test('does not send an empty message', async () => {
  const f = fetcher(ok('Opening.'));
  show(f);
  await screen.findByText('Opening.');
  fireEvent.change(screen.getByLabelText('Your question'), { target: { value: '   ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect(f).toHaveBeenCalledTimes(1);
});

test('suggestions use real card and position names and send when tapped', async () => {
  const f = fetcher(ok('Opening.'), ok('Because.', 13));
  show(f);
  await screen.findByText('Opening.');
  const tips = screen.getAllByRole('button', { name: /\?$/ });
  expect(tips.length).toBe(3);
  expect(tips.map(b => b.textContent).join(' ')).toMatch(/The Tower/);
  fireEvent.click(tips[0]);
  await screen.findByText('Because.');
  expect(bodyOf(f, 1).messages.at(-1)).toEqual({ role: 'user', content: tips[0].textContent });
});

test('a message from her is cut at 600 characters', async () => {
  const f = fetcher(ok('Opening.'), ok('Fine.'));
  show(f);
  await screen.findByText('Opening.');
  fireEvent.change(screen.getByLabelText('Your question'), { target: { value: 'a'.repeat(700) } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  await screen.findByText('Fine.');
  expect(bodyOf(f, 1).messages.at(-1).content).toHaveLength(600);
});

test('from a page opened off the disk it says the chat is not available and asks nothing', () => {
  const f = fetcher();
  show(f, { online: false });
  expect(screen.getByText(/only works in the online version/)).toBeTruthy();
  expect(screen.queryByLabelText('Your question')).toBeNull();
  expect(f).not.toHaveBeenCalled();
});

test('a refused address says so and offers no retry', async () => {
  show(fetcher(status(403, 'origin')));
  expect(await screen.findByText(/not available from this address/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
});

test('a request that never answers gives up and offers a retry', async () => {
  const f = vi.fn(async () => { throw new DOMException('slow', 'TimeoutError'); });
  show(f);
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy();
});

test('headings, lists and emphasis from the AI read as plain lines', async () => {
  const f = fetcher(ok('**How they connect**  \nYour past shaped this.\n\n- **Hope** is near\n* Be *gentle* with yourself'));
  const { container } = show(f);
  await screen.findByText('• Be gentle with yourself', {}, { timeout: 3000 }); // the reply types itself out
  const lines = [...container.querySelectorAll('.said.stars p')].map(p => p.textContent);
  expect(lines).toEqual(['How they connect', 'Your past shaped this.', '• Hope is near', '• Be gentle with yourself']);
});

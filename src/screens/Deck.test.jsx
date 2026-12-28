import { useState } from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { vi } from 'vitest';
import { Library } from './Library';
import { Journal } from './Journal';
import { Home } from './Home';
import { CardPage } from './CardPage';
import { Reading } from './Reading';
import { TOPICS } from '../logic/reading';
import { stubCanvas } from '../test/fakeCtx';

beforeAll(stubCanvas);
const fresh = { passed: [], daily: null, journal: [], settings: { mute: true, lessShake: true } };
const shown = () => [...document.querySelectorAll('.library li a')].map(a => Number(a.getAttribute('href').split('/').at(-1)));
// a screen with a real save behind it
let held;
function Kept({ of: Screen, start, ...rest }) { const [save, setSave] = useState(start); held = save; return <Screen save={save} onSave={setSave} {...rest} />; }

test('the library opens one part of the deck, and a search looks through all of it', () => {
  render(<Library save={{ ...fresh, passed: [24] }} chapter="cups" />);
  expect(shown()).toEqual([...Array(14).keys()].map(i => 36 + i));
  expect(screen.getAllByLabelText('Learned')).toHaveLength(3);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'KNIGHT' } });
  expect(shown()).toEqual([33, 47, 61, 75]);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzz' } });
  expect(screen.getByRole('status').textContent).toContain('zzz');
});
test('a star sign lights up its Major card and its three Minor ones', () => {
  render(<Library save={fresh} />);
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Leo' } });
  expect([...document.querySelectorAll('.mine a')].map(a => a.getAttribute('href'))).toEqual(['#/card/8', '#/card/26', '#/card/27', '#/card/28']);
  expect(screen.getByRole('status').textContent).toBe('Leo\'s card is Strength. Its three Minor cards are Five of Wands, Six of Wands, Seven of Wands. They are glowing below.');
});
test('a Minor card explains its suit, its number and its stars, along its own road', () => {
  render(<CardPage id={40} save={fresh} onSave={vi.fn()} />);
  expect(screen.getByRole('heading', { level: 1 }).textContent.trim()).toBe('Five of Cups');
  expect(screen.getByText('Mars in Scorpio')).toBeTruthy();
  expect(document.querySelector('.recipe').textContent).toBe('Cupsfeelings and love+Fivetrouble and change');
  expect(document.querySelectorAll('.road li')).toHaveLength(14);
  expect(document.querySelectorAll('.road .walked')).toHaveLength(4);
});
test('the card of the day turns once and then stays', () => {
  render(<Kept of={Home} start={fresh} />);
  fireEvent.click(screen.getByRole('button', { name: /Turn over one card for today/ }));
  expect(held.daily.id).toBeGreaterThanOrEqual(0);
  expect(document.querySelector('a.daily').getAttribute('href')).toBe(`#/card/${held.daily.id}`);
  expect(screen.queryByRole('button', { name: /Turn over one card/ })).toBeNull();
});
describe('a finished reading', () => {
  beforeEach(() => vi.useFakeTimers()); afterEach(() => vi.useRealTimers());
  const table = (cards, turned) => ({ reading: { step: 'read', topic: TOPICS[0], question: TOPICS[0].questions[0], spreadKey: 'time', reversals: true, deck: cards.map(id => ({ id, reversed: false })), taken: [0, 1, 2], turned, looking: null } });
  test('is written in the journal once, with a note', () => {
    const memory = table([40, 41, 0], [0, 1, 2]);
    const first = render(<Kept of={Reading} start={fresh} memory={memory} chatUrl="" />);
    expect(held.journal).toHaveLength(1);
    expect(held.journal[0]).toMatchObject({ topic: 'love', spread: 'time', cards: [{ id: 40, reversed: false }, { id: 41, reversed: false }, { id: 0, reversed: false }] });
    fireEvent.change(screen.getByLabelText('Write a note for your journal'), { target: { value: 'hm' } });
    expect(held.journal[0].note).toBe('hm');
    expect(screen.getByText('2 of these cards are Cups, so look at feelings and love.')).toBeTruthy();
    const after = held; first.unmount();
    render(<Kept of={Reading} start={after} memory={memory} chatUrl="" />); // back from looking a card up
    expect(held.journal).toHaveLength(1);
  });
  test('is not written before every card is turned', () => {
    render(<Kept of={Reading} start={fresh} memory={table([40, 41, 0], [0, 1])} chatUrl="" />);
    expect(held.journal).toHaveLength(0);
  });
  test('can be made with the full deck or with the 22 big cards', () => {
    render(<Kept of={Reading} start={fresh} memory={{}} chatUrl="" />);
    const tap = name => fireEvent.click(screen.getByRole('button', { name })), wait = () => act(() => { vi.advanceTimersByTime(3000); });
    const deal = () => { tap('Shuffle the deck'); wait(); tap('Cut the deck'); tap('Pile 1'); return screen.getAllByRole('button', { name: /^Draw card/ }).length; };
    tap(/^Love/); expect(deal()).toBe(78);
    tap('Start again'); tap(/^Love/); tap(/^Only the 22/); expect(deal()).toBe(22);
  });
});
test('the journal shows readings, keeps notes and asks before removing', () => {
  render(<Kept of={Journal} start={{ ...fresh, journal: [{ at: 1798400000000, topic: 'love', question: 'Will it rain?', spread: 'one', cards: [{ id: 50, reversed: true }], note: '' }] }} />);
  expect(screen.getByRole('heading', { name: 'Will it rain?' })).toBeTruthy();
  expect(screen.getByText('Ace of Swords, reversed')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('My notes'), { target: { value: 'It did.' } });
  expect(held.journal[0].note).toBe('It did.');
  fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
  fireEvent.click(screen.getByRole('button', { name: 'Keep it' }));
  expect(held.journal).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
  fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
  expect(held.journal).toHaveLength(0);
  expect(screen.getByText(/Nothing here yet/)).toBeTruthy();
});

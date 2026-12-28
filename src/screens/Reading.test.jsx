import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { vi } from 'vitest';
import { Reading } from './Reading';
import { stubCanvas } from '../test/fakeCtx';
import { CARDS } from '../data/cards';

// the summon itself is tested with the player; here a stand-in reports when its show is over
vi.mock('../components/SummonView', async () => {
  const { useRef } = await import('react');
  return {
    SummonView: ({ card, autoPlay, onFinished }) => {
      const told = useRef(false);
      return <div data-testid="summon" data-autoplay={String(!!autoPlay)}>{`Summoning ${card.name}`}<button type="button" onClick={() => { if (!told.current) { told.current = true; onFinished?.(); } }}>Show over</button></div>;
    },
  };
});
const summoning = () => screen.getByTestId('summon').textContent.replace('Show over', '');
const names = () => screen.getAllByRole('button', { name: /^(Past|Present|Future): / }).map(b => b.getAttribute('aria-label').split(': ')[1]);

beforeAll(stubCanvas);
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
const save = { passed: [], settings: { mute: true, lessShake: true } };
const tap = name => fireEvent.click(screen.getByRole('button', { name }));
const wait = () => act(() => { vi.advanceTimersByTime(3000); });
const show = () => render(<Reading save={save} onSave={vi.fn()} rng={() => .99} />);

function upTo(topic, spread, start = show) {
  start();
  tap(new RegExp(`^${topic}`));
  if (spread) tap(new RegExp(`^${spread}`));
  tap('Shuffle the deck'); wait();
  tap('Cut the deck');
  tap('Pile 2');
}

test('topic, spread, shuffle, cut, draw, turn over, and the reading is told', () => {
  upTo('Love', 'Past, present, future');
  for (let i = 0; i < 3; i++) fireEvent.click(screen.getAllByRole('button', { name: /^Draw card/ })[0]);
  expect(screen.queryByRole('button', { name: /^Draw card/ })).toBeNull();
  wait();
  expect(screen.queryByText('Your reading')).toBeNull();
  tap('Turn all the cards'); wait();
  tap('Show over'); wait(); tap('Show over'); wait();
  expect(screen.getByText('Your reading')).toBeTruthy();
  expect(screen.getAllByText(/^(Past|Present|Future): /, { selector: 'li' })).toHaveLength(3);
});
test('turning one card shows what it says about the topic', () => {
  upTo('Love', 'One card');
  fireEvent.click(screen.getAllByRole('button', { name: /^Draw card/ })[0]);
  wait();
  tap('Turn over Your card'); wait();
  expect(CARDS.some(c => screen.queryAllByText(c.love).length)).toBe(true);
});
test('you can start again', () => {
  upTo('Myself', 'One card');
  tap('Start again');
  expect(screen.getByRole('heading', { name: 'What is on your mind?' })).toBeTruthy();
});
test('the Celtic Cross asks for ten cards', () => {
  upTo('Study and work', 'Celtic Cross');
  expect(screen.getByText('Draw 10 cards. 10 left.')).toBeTruthy();
});
test('starting again mid-deal leaves nothing behind', () => {
  upTo('Myself', 'One card');
  fireEvent.click(screen.getAllByRole('button', { name: /^Draw card/ })[0]);
  tap('Start again'); wait();
  expect(screen.getByRole('heading', { name: 'What is on your mind?' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Turn all the cards' })).toBeNull();
});
test('looking up a card and coming back finds the reading still on the table', () => {
  const memory = {};
  const props = { save, onSave: vi.fn(), rng: () => .99, memory };
  const first = render(<Reading {...props} />);
  tap(/^Love/); tap(/^One card/); tap('Shuffle the deck'); wait(); tap('Cut the deck'); tap('Pile 1');
  fireEvent.click(screen.getAllByRole('button', { name: /^Draw card/ })[0]);
  first.unmount();
  render(<Reading {...props} />); wait(); // the last card finishes landing
  tap('Turn over Your card'); wait();
  expect(screen.getByText('Your reading')).toBeTruthy();
});

const deal = () => {
  upTo('Love', 'Past, present, future');
  for (let i = 0; i < 3; i++) fireEvent.click(screen.getAllByRole('button', { name: /^Draw card/ })[0]);
  wait();
};
test('tapping a card summons it here, with the 1909 card and its whole meaning', () => {
  deal();
  tap('Turn over Present'); wait();
  expect(screen.getByTestId('summon').dataset.autoplay).toBe('true');
  expect(screen.getByAltText(/^1909 original of /)).toBeTruthy();
  for (const part of ['Reversed', 'Symbols', 'Love', 'Work', 'Money']) expect(screen.getByText(part, { selector: 'summary' })).toBeTruthy();
  expect(screen.queryByRole('link', { name: /Watch its summon/ })).toBeNull();
});
test('turning all goes left to right, each card waiting for the one before', () => {
  deal();
  tap('Turn all the cards'); wait();
  expect(screen.getAllByRole('button', { name: /^Turn over/ })).toHaveLength(2); // only the first has turned
  const first = summoning();
  wait(); expect(summoning()).toBe(first); // it stays until its show is over
  tap('Show over'); wait();
  const second = summoning();
  tap('Show over'); wait();
  const third = summoning();
  expect([first, second, third]).toEqual(names().map(n => `Summoning ${n}`));
  tap('Show over'); wait();
  expect(summoning()).toBe(third);
});
test('choosing a card yourself stops the automatic turning', () => {
  deal();
  tap('Turn all the cards'); wait();
  tap('Turn over Future'); wait();
  const chosen = summoning();
  tap('Show over'); wait();
  expect(summoning()).toBe(chosen);
});

const dealReversed = () => {
  render(<Reading save={save} onSave={vi.fn()} rng={() => .1} />);
  tap(/^Love/); tap(/^One card/); tap('Shuffle the deck'); wait(); tap('Cut the deck'); tap('Pile 1');
  fireEvent.click(screen.getAllByRole('button', { name: /^Draw card/ })[0]); wait();
  tap('Turn over Your card'); wait();
};
test('a reversed card is never shown upside down, it is labelled reversed instead', () => {
  dealReversed();
  expect([...document.querySelectorAll('img.turned')]).toHaveLength(0);
  expect(screen.getByText('reversed', { selector: '.rev' })).toBeTruthy();
  expect(screen.getByRole('button', { name: /^Your card: .*, reversed$/ })).toBeTruthy();
  expect(screen.getByText('This card came up reversed.')).toBeTruthy();
});
test('turning all after watching the first card plays it again and carries on', () => {
  deal();
  tap('Turn over Past'); wait();
  tap('Show over'); wait();
  tap('Turn all the cards'); wait();
  const first = summoning();
  tap('Show over'); wait();
  expect(summoning()).not.toBe(first);
});
test('a one card reading can be played again', () => {
  upTo('Love', 'One card');
  fireEvent.click(screen.getAllByRole('button', { name: /^Draw card/ })[0]); wait();
  tap('Turn all the cards'); wait(); tap('Show over'); wait();
  tap('Play all again'); wait();
  expect(screen.getByRole('status').textContent).toBe('Card 1 of 1');
  tap('Show over'); wait();
  expect(screen.getByRole('button', { name: 'Play all again' })).toBeTruthy();
});

describe('the chat under a finished reading', () => {
  const ok = text => new Response(JSON.stringify({ text, left: 14 }), { status: 200 });
  const media = window.matchMedia;
  beforeEach(() => { window.matchMedia = () => ({ matches: true }); }); // calm: answers appear at once
  afterEach(() => { window.matchMedia = media; });
  const flush = () => act(async () => { await vi.advanceTimersByTimeAsync(50); });
  const withChat = (memory, chatFetch) => () => render(<Reading save={save} onSave={vi.fn()} rng={() => .99} memory={memory} chatUrl="https://chat.example/" chatFetch={chatFetch} />);
  const turnEverything = async () => {
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getAllByRole('button', { name: /^Draw card/ })[0]);
    wait();
    tap('Turn all the cards'); wait();
    tap('Show over'); wait(); tap('Show over'); wait();
    await flush();
  };
  // the button is offered beside the cards and under the reading; either one starts it
  const askAI = async () => { fireEvent.click(screen.getAllByRole('button', { name: 'AI reading' })[0]); await flush(); };

  test('right after drawing, the AI button turns every card and answers her question', async () => {
    const chatFetch = vi.fn(async () => ok('Your cards say hello.')), onSave = vi.fn();
    upTo('Love', 'Past, present, future', () => render(<Reading save={save} onSave={onSave} rng={() => .99} chatUrl="https://chat.example/" chatFetch={chatFetch} />));
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getAllByRole('button', { name: /^Draw card/ })[0]);
    wait();
    await askAI();
    expect(names()).toHaveLength(3);
    expect(screen.queryByTestId('summon')).toBeNull();
    expect(screen.getByText('Your cards say hello.')).toBeTruthy();
    expect(chatFetch).toHaveBeenCalledTimes(1);
    const sent = JSON.parse(chatFetch.mock.calls[0][1].body).reading;
    expect(sent.question).toBe('What do I need to know about my love life right now?');
    expect(sent.cards.map(c => c.name + (c.reversed ? ', reversed' : ''))).toEqual(names());
    expect(onSave.mock.calls.at(-1)[0].journal).toHaveLength(1);
    await askAI(); // pressing it again only goes back to the answer
    expect(chatFetch).toHaveBeenCalledTimes(1);
  });

  test('without a chat address there is no AI button', () => {
    upTo('Love', 'One card');
    fireEvent.click(screen.getAllByRole('button', { name: /^Draw card/ })[0]);
    wait();
    expect(screen.queryByRole('button', { name: 'AI reading' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Turn all the cards' })).toBeTruthy();
  });

  test('turning every card by hand never starts the AI by itself', async () => {
    const chatFetch = vi.fn(async () => ok('Your cards say hello.'));
    upTo('Love', 'Past, present, future', withChat({}, chatFetch));
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getAllByRole('button', { name: /^Draw card/ })[0]);
    wait();
    expect(screen.queryByLabelText('Ask about your reading')).toBeNull();
    expect(chatFetch).not.toHaveBeenCalled();
    tap('Turn all the cards'); wait();
    tap('Show over'); wait(); tap('Show over'); wait();
    await flush();
    expect(screen.getByLabelText('Ask about your reading')).toBeTruthy();
    expect(chatFetch).not.toHaveBeenCalled();
    await askAI();
    expect(screen.getByText('Your cards say hello.')).toBeTruthy();
    expect(chatFetch).toHaveBeenCalledTimes(1);
    expect(JSON.parse(chatFetch.mock.calls[0][1].body).reading.cards).toHaveLength(3);
  });

  test('looking a card up and coming back does not send a second reading', async () => {
    const chatFetch = vi.fn(async () => ok('Your cards say hello.'));
    const memory = {};
    upTo('Love', 'Past, present, future', withChat(memory, chatFetch));
    await turnEverything(); await askAI();
    expect(chatFetch).toHaveBeenCalledTimes(1);
    cleanup();
    withChat(memory, chatFetch)();
    await flush();
    expect(screen.getByText('Your cards say hello.')).toBeTruthy();
    expect(chatFetch).toHaveBeenCalledTimes(1);
  });

  test('a new reading asks the stars again', async () => {
    const chatFetch = vi.fn(async () => ok('A reading.'));
    const memory = {};
    upTo('Love', 'Past, present, future', withChat(memory, chatFetch));
    await turnEverything(); await askAI();
    tap('Start again');
    tap(/^Love/); tap(/^Past, present, future/);
    tap('Shuffle the deck'); wait(); tap('Cut the deck'); tap('Pile 1');
    await turnEverything(); await askAI();
    expect(chatFetch).toHaveBeenCalledTimes(2);
  });

  test('the same cards drawn again are a new reading and ask the stars again', async () => {
    const chatFetch = vi.fn(async () => ok('A reading.'));
    upTo('Love', 'Past, present, future', withChat({}, chatFetch));
    await turnEverything(); await askAI();
    tap('Start again');
    tap(/^Love/); tap(/^Past, present, future/);
    tap('Shuffle the deck'); wait(); tap('Cut the deck'); tap('Pile 2');
    await turnEverything(); await askAI();
    expect(chatFetch).toHaveBeenCalledTimes(2);
  });

  test('without a chat address there is no chat and the written reading stays', async () => {
    upTo('Love', 'Past, present, future');
    await turnEverything();
    expect(screen.queryByLabelText('Ask about your reading')).toBeNull();
    expect(screen.getByText('Your reading')).toBeTruthy();
  });
});

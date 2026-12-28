import { render, screen, fireEvent, act } from '@testing-library/react';
import { VOICES } from './i18n';
import { App } from './App';
import { CARDS } from './data/cards';
import { CARDS_ZH } from './data/cards.zh';
import { WORDS_ZH } from './data/words.zh';
import { SIGNS, signOf } from './data/astro';
import { CHAPTERS, RANK_WORDS } from './data/suits';
import { TOPICS, SPREADS, shuffle, story } from './logic/reading';
import { readingPayload } from './logic/chat';
import { suggestions } from './components/Chat';
import { Reading } from './screens/Reading';
import { drawToday } from './logic/daily';
import { LangContext } from './i18n';
import { stubCanvas } from './test/fakeCtx';

const zh = VOICES.zh;
const chinese = /[\u4e00-\u9fff]/, latin = /[A-Za-z]{2,}/;
beforeAll(stubCanvas);

test('the 78 Chinese cards have the same shape as the English ones', () => {
  expect(CARDS_ZH).toHaveLength(78);
  const all = c => [c.name, ...c.keywords, c.short, c.upright, ...c.reversed.keywords, c.reversed.short, c.reversed.text, ...c.symbols.flatMap(s => [s.thing, s.means]), c.love, c.work, c.money, c.journey];
  CARDS_ZH.forEach((c, i) => {
    expect([c.id, c.numeral, c.suit, c.rank]).toEqual([CARDS[i].id, CARDS[i].numeral, CARDS[i].suit, CARDS[i].rank]);
    expect(all(c)).toHaveLength(all(CARDS[i]).length);
    for (const line of all(c)) { expect(line).toMatch(chinese); expect(line).not.toMatch(latin); }
  });
});
test('a quiz clue never gives the Chinese name away, and no two are the same', () => {
  for (const c of CARDS_ZH) for (const clue of [c.short, c.reversed.short, ...c.keywords, ...c.reversed.keywords]) expect(clue).not.toContain(c.name);
  for (const pick of [c => c.name, c => c.short, c => c.reversed.short, c => c.keywords.join(), c => c.reversed.keywords.join()]) expect(new Set(CARDS_ZH.map(pick)).size).toBe(78);
});
test('every line on screen has its Chinese, with the same blanks to fill', () => {
  const files = import.meta.glob(['./App.jsx', './screens/*.jsx', './components/*.jsx', './logic/*.js', '!./**/*.test.*'], { eager: true, query: '?raw', import: 'default' });
  const used = Object.values(files).flatMap(code => [...code.matchAll(/\bt\([^'"`)]*?'((?:[^'\\]|\\.)*)'(?: : '((?:[^'\\]|\\.)*)')?/g)].flatMap(m => [m[1], m[2]])).filter(Boolean).map(s => s.replace(/\\'/g, "'"));
  const data = [...TOPICS.flatMap(o => [o.name, o.hint, ...o.questions]), ...SPREADS.flatMap(s => [s.name, s.about, ...s.positions.flatMap(p => [p.title, p.asks])]),
    ...SIGNS.flatMap(s => [s.name, s.dates]), ...CARDS.map(c => signOf(c.id).name), ...CHAPTERS.flatMap(c => [c.name, c.about, c.gist]).filter(Boolean), ...RANK_WORDS.flat()];
  expect(used.length).toBeGreaterThan(80);
  expect([...new Set([...used, ...data])].filter(line => !Object.hasOwn(WORDS_ZH, line))).toEqual([]);
  const blanks = s => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort().join();
  for (const [en, cn] of Object.entries(WORDS_ZH)) if (!en.includes('{nth}')) expect(blanks(cn)).toBe(blanks(en));
});
test('the button at the top turns the whole game Chinese, and it stays so', () => {
  const first = render(<App />);
  fireEvent.click(screen.getByRole('button', { name: '中文' }));
  expect(screen.getByRole('heading', { name: '塔罗学堂' })).toBeTruthy();
  expect(document.documentElement.lang).toBe('zh-Hans');
  first.unmount();
  render(<App />);
  expect(screen.getByRole('heading', { name: '塔罗学堂' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'EN' }));
  expect(screen.getByRole('heading', { name: 'Card School' })).toBeTruthy();
});
test.each(['#/', '#/library', '#/lessons', '#/lesson/0', '#/card/0', '#/card/8', '#/card/40', '#/card/77', '#/reading', '#/library/cups', '#/lessons/swords', '#/lesson/40', '#/journal'])('no English is left on %s', hash => {
  localStorage.setItem('tarot.v1', JSON.stringify({ passed: [], journal: [{ at: 1798400000000, topic: 'love', question: TOPICS[0].questions[0], spread: 'one', cards: [{ id: 50, reversed: true }] }], daily: drawToday(), settings: { lang: 'zh', mute: true } }));
  location.hash = hash;
  const { container } = render(<App />);
  container.querySelectorAll('.credit, .langs').forEach(e => e.remove()); // names stay as they are
  const labels = [...container.querySelectorAll('[aria-label], [alt], [placeholder]')].flatMap(e => ['aria-label', 'alt', 'placeholder'].map(k => e.getAttribute(k) ?? ''));
  const text = [container.textContent, ...labels].join(' ').replace(/\b[XVI]+\b|[XVI]{2,}/g, '');
  expect(text).toMatch(chinese);
  expect(text.match(/[A-Za-z]{2,}/g)).toBeNull();
});
test('a finished reading is Chinese, and so is what the AI is given', () => {
  const chosen = SPREADS.find(s => s.key === 'time'), drawn = [{ id: 0 }, { id: 8, reversed: true }, { id: 17 }];
  expect(story(chosen, drawn, zh)[1]).toBe(`现在：力量（逆位），${CARDS_ZH[8].reversed.short}`);
  const sent = readingPayload(TOPICS[0], TOPICS[0].questions[0], chosen, drawn, zh);
  expect(sent.lang).toBe('zh');
  expect(JSON.stringify([sent.topic, sent.question, sent.spread, sent.cards.map(c => [c.position, c.name, c.keywords, c.meaning])])).not.toMatch(latin);
  expect(suggestions(sent, zh).join()).not.toMatch(latin);
  const memory = { reading: { step: 'read', topic: TOPICS[0], question: TOPICS[0].questions[0], spreadKey: 'time', reversals: true, deck: shuffle(() => .5), taken: [0, 1, 2], turned: [0, 1, 2], looking: null } };
  const { container } = render(<LangContext.Provider value={zh}><Reading save={{ passed: [], settings: { mute: true, lessShake: true } }} onSave={() => {}} memory={memory} chatUrl="" /></LangContext.Provider>);
  expect(container.textContent).not.toMatch(latin);
});
test('her own question is never changed', () => {
  expect(zh.t('Will {he} call me?')).toBe('Will {he} call me?');
  expect(zh.t('constructor')).toBe('constructor');
});
test('with a single card the first suggestion is a plain question about it', () => {
  const one = SPREADS.find(s => s.key === 'one'), sent = readingPayload(TOPICS[0], '', one, [{ id: 67, reversed: false }], VOICES.en);
  expect(suggestions(sent, VOICES.en)[0]).toBe('What does Four of Pentacles mean for me?');
});

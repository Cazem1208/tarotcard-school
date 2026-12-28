import { CARDS } from './cards';
import { SUITS } from './minor';

test('78 cards, complete and distinct', () => {
  expect(CARDS.map(c => c.id)).toEqual([...Array(78).keys()]);
  expect([0, 4, 16, 17, 21, 22, 35, 36, 50, 64, 77].map(i => CARDS[i].name)).toEqual(['The Fool', 'The Emperor', 'The Tower', 'The Star', 'The World',
    'Ace of Wands', 'King of Wands', 'Ace of Cups', 'Ace of Swords', 'Ace of Pentacles', 'King of Pentacles']);
  for (const all of [c => c.name, c => c.short, c => c.reversed.short, c => c.upright, c => c.journey]) expect(new Set(CARDS.map(all)).size).toBe(78);
  for (const c of CARDS) {
    expect(new Set(c.keywords).size).toBe(3);
    expect(new Set(c.reversed.keywords).size).toBe(3);
    expect(c.symbols.length).toBeGreaterThanOrEqual(3);
    for (const k of ['short', 'upright', 'love', 'work', 'money', 'journey']) expect(c[k]).toBeTruthy();
    expect(!!c.numeral).toBe(c.id < 22);
    for (const s of [c.short, c.reversed.short]) {
      expect([s, s.split(' ').length <= 12]).toEqual([s, true]);
      expect(s).not.toContain(c.name.replace(/^The /, ''));
    }
    // the chat only takes keywords up to this length
    for (const k of [...c.keywords, ...c.reversed.keywords]) expect([k, k.length <= 30]).toEqual([k, true]);
  }
  const symbol = (id, thing) => CARDS[id].symbols.find(s => s.thing === thing).means;
  expect(symbol(5, 'The two students')).toMatch(/teaching/i);
  expect(symbol(20, 'The red cross flag')).toMatch(/new life/i);
  expect(CARDS[4].keywords).toEqual(['Authority', 'Structure', 'Stability']);
  expect(CARDS[16].keywords).toEqual(['Upheaval', 'Sudden change', 'Truth']);
  expect(CARDS[17].keywords).toEqual(['Hope', 'Healing', 'Renewal']);
});

test('each suit runs from Ace to King', () => {
  for (const suit of SUITS) expect(CARDS.filter(c => c.suit === suit).map(c => c.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  expect(CARDS.filter(c => !c.suit)).toHaveLength(22);
});

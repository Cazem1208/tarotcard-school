import { CARDS } from './cards';

test('22 cards, complete and distinct', () => {
  expect(CARDS.map(c => c.id)).toEqual([...Array(22).keys()]);
  expect([CARDS[0].name, CARDS[4].name, CARDS[16].name, CARDS[17].name, CARDS[21].name])
    .toEqual(['The Fool', 'The Emperor', 'The Tower', 'The Star', 'The World']);
  expect(new Set(CARDS.map(c => c.short)).size).toBe(22);
  expect(new Set(CARDS.map(c => c.reversed.short)).size).toBe(22);
  for (const c of CARDS) {
    expect(c.keywords).toHaveLength(3);
    expect(c.reversed.keywords).toHaveLength(3);
    expect(c.symbols.length).toBeGreaterThanOrEqual(3);
    for (const k of ['numeral', 'short', 'upright', 'love', 'work', 'money', 'journey']) expect(c[k]).toBeTruthy();
    for (const s of [c.short, c.reversed.short]) {
      expect(s.split(' ').length).toBeLessThanOrEqual(12);
      expect(s).not.toContain(c.name.replace(/^The /, ''));
    }
  }
  const symbol = (id, thing) => CARDS[id].symbols.find(s => s.thing === thing).means;
  expect(symbol(5, 'The two students')).toMatch(/teaching/i);
  expect(symbol(20, 'The red cross flag')).toMatch(/new life/i);
  expect(CARDS[4].keywords).toEqual(['Authority', 'Structure', 'Stability']);
  expect(CARDS[16].keywords).toEqual(['Upheaval', 'Sudden change', 'Truth']);
  expect(CARDS[17].keywords).toEqual(['Hope', 'Healing', 'Renewal']);
});

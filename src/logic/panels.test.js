import { layout } from './panels';

const W = 1334, H = 712;
const inside = boxes => Object.values(boxes).every(b => b.x >= 0 && b.x + b.width <= W + .5 && b.y >= 0 && b.y + b.height <= H + .5);
const order = boxes => boxes.original.x + boxes.original.width < boxes.card.x && boxes.card.x + boxes.card.width < boxes.text.x;

test.each([[null], ['original'], ['card'], ['text']])('%s: original, card, text side by side and on screen', focus => {
  const b = layout(focus, W, H);
  expect(order(b)).toBe(true);
  expect(inside(b)).toBe(true);
});
test('at rest our card is taller than the original, which is the smallest', () => {
  const b = layout(null, W, H);
  expect(b.card.height).toBeGreaterThan(b.original.height * 1.3);
  expect(b.original.width).toBeLessThan(b.card.width);
});
test.each([['original'], ['card'], ['text']])('%s grows when chosen and the others give way', focus => {
  const rest = layout(null, W, H), b = layout(focus, W, H);
  expect(b[focus].width).toBeGreaterThan(rest[focus].width * 1.05);
  for (const other of ['original', 'card', 'text'].filter(k => k !== focus)) expect(b[other].width).toBeLessThanOrEqual(rest[other].width + .5);
});
test('a long description is capped to the screen and can scroll', () => {
  const b = layout('text', W, H, 3000);
  expect(b.text.height).toBeLessThanOrEqual(H + .5);
  expect(b.text.maxHeight * b.text.scale).toBeCloseTo(H);
});
// the book is as tall as its words plus its margins, up to the room it is given
test.each([[1100, 507], [1640, 956], [1186, 644], [844, 526]])('a long page stays inside a %i by %i stage', (w, h) => {
  for (const words of [300, 560, 700, 1400]) for (const focus of [null, 'text', 'card']) {
    const { text } = layout(focus, w, h, words);
    const drawn = Math.min(words + 44, text.maxHeight) * text.scale;
    expect(text.y + drawn).toBeLessThanOrEqual(h + .5);
  }
});

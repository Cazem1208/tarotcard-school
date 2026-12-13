// Where the three panels of a card page sit. Each is drawn at its design size, then scaled as a whole.
export const DESIGN = { original: [240, 470], card: [400, 668], text: [480, 560] };
const GAP = 26, ORDER = ['original', 'card', 'text'];
const MARGINS = 44; // the book's top and bottom padding, around its words
// share of the screen width each panel takes, for each thing that can be expanded
const SHARE = {
  rest: { original: .15, card: .30, text: .36 },
  original: { original: .31, card: .23, text: .25 },
  card: { original: .12, card: .42, text: .27 },
  text: { original: .14, card: .22, text: .52 },
};

export function layout(focus, width, height, textHeight = DESIGN.text[1]) {
  const share = SHARE[focus ?? 'rest'];
  const tall = { ...DESIGN, text: [DESIGN.text[0], Math.min(Math.max(textHeight, 320), 600)] };
  let sizes = ORDER.map(key => {
    const [w, h] = tall[key];
    const scale = Math.min(share[key] * width / w, height / h);
    return { key, w, h, scale };
  });
  const total = () => sizes.reduce((sum, s) => sum + s.w * s.scale, GAP * 2);
  if (total() > width) {
    const fit = (width - GAP * 2) / (total() - GAP * 2);
    sizes = sizes.map(s => ({ ...s, scale: s.scale * fit }));
  }
  let x = (width - total()) / 2;
  return Object.fromEntries(sizes.map(({ key, w, h, scale }) => {
    // the book grows with its words until it fills the stage, so centre the height it will really have
    if (key === 'text') h = Math.min(Math.max(textHeight + MARGINS, 320), height / scale);
    const box = { x, y: Math.max(0, (height - h * scale) / 2), scale, width: w * scale, height: h * scale, maxHeight: height / scale };
    x += w * scale + GAP;
    return [key, box];
  }));
}

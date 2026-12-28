// The paper box the 56 Minor Arcana are built from: the four suit objects, people, horses, thrones and weather.
import { C, piece, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes, cloudShape, wing, story } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put, makePiece } from '../paper';

export { C, piece, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes, cloudShape, wing, story, clamp, ease, smooth, back, lerp, rnd, put };

/* ---- timing: how far along something is that starts at `at` ---- */
export const pop = (u, at, len = .5) => (u < at ? 0 : back((u - at) / len));
export const on = (u, at, len = .5) => smooth((u - at) / len);
export const go = (u, at, len = .8) => ease((u - at) / len);
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// a knock at time `at` that dies away: 1 at the blow, 0 when it is over
export const hit = (u, at, len = .4) => (u < at || u > at + len ? 0 : 1 - (u - at) / len);

/* ---- small pieces: cut once on a canvas just big enough, then stamped where needed ---- */
export const prop = (w, h, draw, depth = 7) => makePiece((c, shapes) => draw(shapes, c), depth, Math.ceil(w), Math.ceil(h));
export function stamp(g, img, x, y, { a = 0, s = 1, sx = 1, sy = 1, ax = .5, ay = .5, alpha = 1 } = {}) {
  if (alpha <= 0 || s === 0) return;
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); if (a) g.rotate(a); g.scale(s * sx, s * sy);
  g.drawImage(img, -img.width * ax, -img.height * ay); g.restore();
}
const once = make => { let made; return () => (made ??= make()); };

/* ---- the four suits ---- */
export const leaf = (s, x, y, d, size = 1, colour = C.green) => s.poly([[x, y], [x + d * 12 * size, y - 13 * size], [x + d * 28 * size, y - 11 * size], [x + d * 17 * size, y + 2 * size]], colour);
export const WAND = once(() => prop(100, 460, s => {
  s.line([[50, 442], [49, 300], [52, 170], [50, 26]], '#6b3a1c', 22); s.line([[47, 438], [46, 300], [49, 170], [47, 30]], '#a8622f', 13);
  s.disc(50, 26, 15, '#a8622f', 13); for (const y of [120, 236, 350]) s.disc(48, y, 6, '#6b3a1c', 9);
  for (const [y, d] of [[70, 1], [104, -1], [190, 1], [262, -1], [330, 1]]) leaf(s, 50 + d * 8, y, d);
  leaf(s, 52, 20, 1, .8); leaf(s, 48, 18, -1, .8);
}));
export const CUP = once(() => prop(120, 140, s => {
  s.poly([[12, 14], [108, 14], [96, 58], [74, 80], [46, 80], [24, 58]], C.gold); s.poly([[12, 14], [46, 14], [40, 76], [24, 58]], C.pale);
  s.line([[60, 78], [60, 112]], C.gold, 15); s.disc(60, 94, 13, '#c98f2c', 7); s.disc(60, 118, 36, C.gold, 11); s.disc(60, 14, 48, '#fff0b0', 8); s.disc(60, 15, 41, '#a86f1e', 5);
  s.line([[22, 44], [98, 44]], '#c98f2c', 5);
}));
export const SWORD = once(() => prop(130, 420, s => {
  s.poly([[52, 300], [52, 46], [65, 14], [78, 46], [78, 300]], C.silver); s.poly([[52, 300], [52, 46], [65, 14], [65, 300]], '#f1f4fb'); s.line([[65, 60], [65, 296]], C.steel, 4);
  s.poly([[14, 296], [116, 296], [120, 316], [10, 316]], C.gold); s.disc(12, 306, 11, C.gold); s.disc(118, 306, 11, C.gold);
  s.line([[65, 318], [65, 376]], C.wine, 17); for (const y of [330, 346, 362]) s.line([[56, y], [74, y - 5]], C.gold, 4); s.disc(65, 390, 15, C.gold);
}));
export const COIN = once(() => prop(140, 140, s => {
  s.disc(70, 70, 60, '#c98f2c'); s.disc(68, 67, 57, C.gold); s.disc(68, 67, 46, C.pale); s.line(ringPath(68, 67, 46), '#a86f1e', 5);
  const p = many(6, i => { const a = i * 2.5133 - Math.PI / 2; return [68 + Math.cos(a) * 41, 67 + Math.sin(a) * 41]; });
  s.line(p, '#a86f1e', 6);
}));
export const wand = (g, x, y, o) => stamp(g, WAND(), x, y, o);
export const cup = (g, x, y, o) => stamp(g, CUP(), x, y, { s: .8, ...o });
export const sword = (g, x, y, o) => stamp(g, SWORD(), x, y, o);
export const coin = (g, x, y, o) => stamp(g, COIN(), x, y, { s: .8, ...o });
// a coin that turns on its edge as it arrives
export const spinCoin = (g, x, y, u, at, s = .8, o) => { if (u >= at) { const k = go(u, at, .7); coin(g, x, y, { s: s * pop(u, at, .45), sx: k < 1 ? Math.cos((1 - k) * 9) : 1, ...o }); } };

// the hand that holds out every Ace: a fist to grip with, or an open palm. The cloud is on the right.
export const FIST = once(() => prop(380, 230, s => {
  s.line([[120, 118], [230, 118]], C.white, 56); s.poly([[196, 84], [262, 74], [262, 164], [196, 152]], '#dfe9ff');
  s.disc(96, 118, 48, C.white, 46); for (let i = 0; i < 4; i++) s.line([[58, 90 + i * 19], [104, 88 + i * 19]], i % 2 ? '#fff3e0' : C.white, 18);
  s.line([[108, 78], [84, 66]], C.white, 19); for (let i = 1; i < 4; i++) s.line([[60, 80 + i * 19], [100, 79 + i * 19]], '#d8c4a8', 3);
  cloudShape(s, 292, 118, 1, C.silver); cloudShape(s, 310, 96, .66, '#eef2fb'); s.disc(262, 146, 34, '#eef2fb'); s.disc(330, 150, 30, C.silver);
}, 10));
export const PALM = once(() => prop(400, 200, s => {
  s.poly([[40, 78], [66, 70], [150, 92], [250, 82], [254, 134], [160, 146], [100, 132]], C.white); s.line([[62, 80], [30, 60]], C.white, 17); s.line([[82, 88], [44, 78]], '#fff3e0', 16); s.line([[96, 100], [56, 98]], C.white, 16);
  s.line([[150, 96], [118, 62]], C.white, 19); s.poly([[222, 72], [276, 66], [276, 150], [222, 144]], '#dfe9ff');
  cloudShape(s, 312, 108, 1, C.silver); cloudShape(s, 330, 84, .66, '#eef2fb'); s.disc(286, 138, 32, '#eef2fb');
}, 10));

/* ---- people. Feet at the point they are stamped on; `h` is the height of someone standing ---- */
const HATS = {
  crown(s, P, u, k) { s.poly(P([[-12, -89], [-14, -103], [-7, -96], [0, -107], [7, -96], [14, -103], [12, -89]]), k); for (const x of [-7, 0, 7]) s.disc(...P([[x, -92]])[0], 1.7 * u, C.red); },
  cap(s, P, u, k) { s.poly(P([[-13, -88], [-12, -98], [2, -102], [13, -96], [14, -88]]), k); s.line(P([[-15, -88], [16, -87]]), k, 4.5 * u); s.line(P([[8, -92], [17, -103], [15, -112]]), C.pale, 3.4 * u); },
  tall(s, P, u, k) { s.poly(P([[-12, -88], [-9, -116], [3, -122], [12, -88]]), k); s.line(P([[-13, -88], [13, -88]]), C.gold, 3.6 * u); },
  helmet(s, P, u, k) { s.poly(P([[-13, -78], [-13, -91], [-6, -98], [6, -98], [13, -91], [13, -78], [9, -86], [-9, -86]]), C.silver); s.line(P([[-13, -87], [13, -87]]), C.steel, 3 * u); s.line(P([[0, -98], [9, -110], [20, -108], [26, -98]]), k, 7 * u); s.line(P([[2, -98], [8, -105], [18, -103]]), C.pale, 3 * u); },
  wreath(s, P, u, k) { for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; const [x, y] = P([[Math.cos(a) * 12, -83 + Math.sin(a) * 10]])[0]; s.disc(x, y, 3.4 * u, i % 2 ? k : C.green, 2.6 * u); } },
  turban(s, P, u, k) { const [x, y] = P([[0, -93]])[0]; s.disc(x, y, 15 * u, k, 7.5 * u); s.disc(x + 2 * u, y - 5 * u, 10 * u, k, 6 * u); s.line(P([[-13, -92], [6, -98]]), C.pale, 2.4 * u); s.disc(...P([[4, -92]])[0], 2.6 * u, C.pale); },
  band(s, P, u, k) { s.line(P([[-11, -87], [11, -88]]), k, 5 * u); s.line(P([[11, -87], [18, -80]]), k, 3 * u); },
  scarf(s, P, u, k) { s.poly(P([[-13, -80], [-11, -96], [2, -100], [13, -94], [13, -80], [8, -88], [-8, -88]]), k); s.poly(P([[10, -92], [24, -88], [20, -74], [12, -80]]), k); },
};
function head(s, P, u, o) {
  const [hx, hy] = P([[0, -80]])[0], skin = o.skin, turn = o.look * 3.2;
  if (o.hat === 'hood') { s.poly(P([[-17, -64], [-16, -88], [0, -99], [16, -88], [17, -64]]), o.hatColour); }
  if (o.long) s.poly(P([[-13, -86], [13, -86], [18, -50], [0, -58], [-18, -50]]), o.hair);
  if (o.behind) { s.disc(hx, hy, 11.5 * u, o.hair, 13 * u); }
  else {
    s.disc(hx, hy, 11 * u, skin, 12.5 * u);
    if (o.beard) s.poly(P([[-10.5, -78], [-6, -74], [6, -74], [10.5, -78], [8, -62], [0, -55], [-8, -62]]), o.beard);
    if (o.hat !== 'hood') s.poly(P([[-12, -78], [-10, -93], [2, -96], [12, -88], [12, -77], [8, -87], [-6, -87]]), o.hair);
    for (const d of [-1, 1]) {
      const [x, y] = P([[d * 4.5 + turn, -79]])[0];
      if (o.eyes === 'open') s.disc(x, y, 1.6 * u, C.dark, 1.9 * u);
      else if (o.eyes === 'closed') s.line([[x - 2.4 * u, y], [x, y + 1.3 * u], [x + 2.4 * u, y]], C.dark, 1.3 * u);
      s.disc(x + d * 2.6 * u, y + 4.6 * u, 2.1 * u, '#e58f7c', 1.4 * u);
    }
    if (o.eyes === 'blind') { s.line(P([[-11.5, -80], [11.5, -80]]), C.white, 6 * u); s.line(P([[11, -80], [19, -74]]), C.white, 3 * u); s.line(P([[11, -80], [17, -68]]), C.white, 3 * u); }
    const m = o.smile * 1.7, wide = 3 + Math.max(0, o.smile) * .7;
    s.line(P(many(9, i => { const q = i / 4 - 1; return [q * wide + turn, -72.8 + m * (.6 - q * q)]; })), '#a4545a', 1.4 * u);
    if (o.hat === 'hood') s.line(P([[-13, -66], [-12.5, -86], [0, -95], [12.5, -86], [13, -66]]), o.hatColour, 5 * u);
  }
  if (HATS[o.hat]) HATS[o.hat](s, P, u, o.hatColour);
}
const looks = o => ({ h: 430, robe: C.red, trim: C.gold, skin: C.skin, hair: C.brown, long: false, legs: null, boots: C.brown, cape: null, hat: null, hatColour: C.gold, beard: null, eyes: 'open', smile: 1, look: 0, behind: false, belt: null, collar: null, dots: null, ...o });
const stood = (img, ay) => Object.assign((g, x, y, o) => stamp(g, img, x, y, { ay, ...o }), { img });

export function folk(options) {
  const o = looks(options), u = o.h / 100, w = 70 * u, h = 134 * u, y0 = 128 * u, P = pts => pts.map(([a, b]) => [w / 2 + a * u, y0 + b * u]);
  return stood(prop(w, h, s => {
    if (o.cape) s.poly(P([[-14, -68], [14, -68], [27, -4], [-27, -4]]), o.cape);
    if (o.legs) {
      for (const d of [-1, 1]) { s.line(P([[d * 6, -36], [d * 8, -6]]), o.legs, 9 * u); s.poly(P([[d * 8 - 5, -9], [d * 8 + 5, -9], [d * 8 + (d > 0 ? 9 : 5), 0], [d * 8 - (d < 0 ? 9 : 5), 0]]), o.boots); }
      s.poly(P([[-13, -68], [13, -68], [19, -30], [-19, -30]]), o.robe); s.line(P([[-18, -32], [18, -32]]), o.trim, 3 * u);
    } else {
      s.poly(P([[-13, -68], [13, -68], [23, -1], [-23, -1]]), o.robe); s.line(P([[-21, -4], [21, -4]]), o.trim, 3.4 * u);
      if (!o.behind) s.poly(P([[-3.4, -68], [3.4, -68], [6, -5], [-6, -5]]), o.trim);
    }
    if (o.dots) for (const [x, y] of [[-9, -58], [8, -60], [-11, -42], [11, -44], [0, -50], ...(o.legs ? [] : [[-13, -26], [13, -28], [-16, -12], [16, -13]])]) s.disc(...P([[x, y]])[0], 2.2 * u, o.dots);
    s.line(P([[-14, -45], [14, -45]]), o.belt ?? o.trim, 4 * u);
    if (o.collar) s.poly(P([[-14, -69], [14, -69], [10, -58], [0, -54], [-10, -58]]), o.collar);
    head(s, P, u, o);
  }), y0 / h);
}
// someone on a chair or a throne: the same person, with a lap
export function sitter(options) {
  const o = looks(options), u = o.h / 100, w = 84 * u, h = 134 * u, y0 = 128 * u, P = pts => pts.map(([a, b]) => [w / 2 + a * u, y0 + b * u]), up = pts => P(pts.map(([a, b]) => [a, b - 6]));
  return stood(prop(w, h, s => {
    if (o.cape) s.poly(up([[-15, -68], [15, -68], [32, -14], [30, 4], [-30, 4], [-32, -14]]), o.cape);
    s.poly(up([[-13, -68], [13, -68], [18, -38], [-18, -38]]), o.robe);
    s.poly(P([[-19, -46], [19, -46], [27, -34], [25, -2], [-25, -2], [-27, -34]]), o.robe);
    s.line(P([[-10, -37], [-13, -8]]), o.trim, 2.4 * u); s.line(P([[10, -37], [13, -8]]), o.trim, 2.4 * u);
    s.line(P([[-24, -5], [24, -5]]), o.trim, 3.4 * u); s.disc(...P([[-11, -1]])[0], 6 * u, o.boots, 3 * u); s.disc(...P([[11, -1]])[0], 6 * u, o.boots, 3 * u);
    if (o.dots) for (const [x, y] of [[-8, -64], [8, -66], [0, -54], [-19, -28], [19, -29], [-18, -14], [0, -22], [18, -15]]) s.disc(...P([[x, y]])[0], 2.4 * u, o.dots);
    s.line(up([[-15, -44], [15, -44]]), o.belt ?? o.trim, 4 * u);
    if (o.collar) s.poly(up([[-15, -69], [15, -69], [11, -57], [0, -53], [-11, -57]]), o.collar);
    head(s, up, u, o);
  }), y0 / h);
}
// an arm from shoulder to hand, wherever they are this frame
const sleeves = new Map();
export function reach(g, sleeve, x1, y1, x2, y2, w = 1, skin = C.skin) {
  const key = sleeve + skin;
  if (!sleeves.has(key)) sleeves.set(key, prop(64, 170, s => { s.line([[32, 96], [32, 136]], skin, 17); s.line([[32, 24], [32, 100]], sleeve, 27); s.line([[24, 104], [40, 104]], C.gold, 5); s.disc(32, 140, 13, skin); }, 5));
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) / 116;
  g.save(); g.translate(x1, y1); g.rotate(Math.atan2(-dx, dy)); g.scale(w, len); g.drawImage(sleeves.get(key), -32, -24); g.restore();
}

/* ---- a horse in profile, facing left. Legs swing from their own pieces ---- */
export function steed({ coat = C.white, mane = C.stone, rein = C.red, cloth = null }) {
  const body = prop(470, 340, s => {
    s.line([[382, 164], [430, 200], [434, 276]], mane, 26);
    s.disc(276, 204, 122, coat, 68); s.poly([[186, 214], [112, 96], [160, 66], [262, 156]], coat); s.disc(104, 98, 50, coat, 32); s.disc(66, 110, 24, coat, 20);
    s.poly([[128, 74], [140, 30], [158, 74]], coat); s.poly([[150, 58], [172, 62], [250, 146], [216, 142], [222, 164], [180, 118]], mane);
    s.disc(98, 88, 6, C.dark); s.disc(52, 106, 4, C.dark); s.line([[82, 74], [78, 122]], rein, 6); s.line([[78, 114], [130, 128], [236, 170]], rein, 6);
    if (cloth) { s.poly([[210, 140], [346, 142], [362, 236], [196, 236]], cloth); s.line([[196, 234], [362, 234]], C.gold, 8); for (const x of [230, 280, 328]) s.disc(x, 190, 11, C.gold); }
  }, 11);
  const leg = prop(60, 190, s => { s.poly([[14, 6], [46, 6], [38, 100], [22, 100]], coat); s.line([[30, 90], [28, 160]], coat, 17); s.disc(27, 166, 15, C.dark, 10); }, 6);
  // x, y: where the hooves meet the ground. swing: how far the legs go. pace: steps a second
  return (g, x, y, u, { s = 1, swing = .2, pace = 6, a = 0, flip = 1, rear = 0, lift = 0 } = {}, rider) => {
    g.save(); g.translate(x, y - lift); g.scale(flip * s, s);
    if (rear) { g.translate(90, 0); g.rotate(rear); g.translate(-90, 0); } if (a) g.rotate(a);
    const step = [-78, -46, 74, 102].map((dx, i) => [dx, Math.sin(u * pace + [0, 2.4, 1.2, 3.6][i]) * swing + (rear && i < 2 ? rear * (i ? 2.6 : 1.8) : 0)]);
    for (const [dx, t] of step) { g.save(); g.translate(dx, -162); g.rotate(t); g.drawImage(leg, -30, -8); g.restore(); }
    g.drawImage(body, -276, -384); rider?.(g); g.restore();
  };
}

/* ---- seats ---- */
export const throne = (back0, trim, emblem, { w = 330, h = 520, arch = true } = {}) => prop(w, h, (s, c) => {
  const m = w / 2;
  s.poly(arch ? [[44, h - 60], [44, 90], [m - 60, 30], [m, 12], [m + 60, 30], [w - 44, 90], [w - 44, h - 60]] : [[48, h - 60], [48, 16], [w - 48, 16], [w - 48, h - 60]], back0);
  s.line(arch ? [[62, h - 80], [62, 100], [m - 54, 48], [m, 34], [m + 54, 48], [w - 62, 100], [w - 62, h - 80]] : [[66, h - 80], [66, 36], [w - 66, 36], [w - 66, h - 80]], trim, 8);
  for (const d of [0, 1]) { const x = d ? w - 40 : 40; s.poly([[x - 28, h - 210], [x + 28, h - 210], [x + 24, h - 40], [x - 24, h - 40]], back0); s.disc(x, h - 212, 31, trim, 20); }
  s.poly([[8, h - 52], [w - 8, h - 52], [w, h - 8], [0, h - 8]], back0); s.line([[12, h - 50], [w - 12, h - 50]], trim, 7);
  emblem?.(s, m, c);
}, 12);

/* ---- places and weather ---- */
export const ground = (s, points, colour) => s.poly([...points, [600, 900], [0, 900]], colour);
export function castle(s, x, y, k = 1, colour = C.stone, roof = C.red) {
  const P = pts => pts.map(([a, b]) => [x + a * k, y + b * k]);
  s.poly(P([[-60, 0], [-60, -44], [60, -44], [60, 0]]), colour); for (const a of [-44, 0, 44]) s.poly(P([[a - 9, -44], [a - 9, -54], [a + 9, -54], [a + 9, -44]]), colour);
  for (const [a, h] of [[-58, 74], [58, 66], [6, 98]]) { s.poly(P([[a - 15, 0], [a - 15, -h], [a + 15, -h], [a + 15, 0]]), colour); s.poly(P([[a - 20, -h], [a, -h - 34], [a + 20, -h]]), roof); s.poly(P([[a - 4, -h + 24], [a - 4, -h + 10], [a + 4, -h + 10], [a + 4, -h + 24]]), C.dark); }
}
export function tree(s, x, y, k = 1, colour = C.forest, light = C.green) {
  s.line([[x, y], [x, y - 74 * k]], C.brown, 14 * k);
  for (const [a, b, r] of [[-30, -84, 30], [30, -86, 30], [0, -116, 38], [0, -80, 30]]) s.disc(x + a * k, y + b * k, r * k, colour); for (const [a, b] of [[-14, -112], [18, -94], [-26, -82]]) s.disc(x + a * k, y + b * k, 11 * k, light);
}
export function mountains(s, y, points, colour, snow) {
  s.poly([[0, 900], [0, y], ...points, [600, y], [600, 900]], colour);
  if (snow) points.forEach(([x, top], i) => { if (i % 2 === 0) s.poly([[x, top], [x + 20, top + 30], [x + 6, top + 24], [x - 5, top + 34], [x - 20, top + 30]], snow); });
}
// rows of paper waves that never stop
export function sea(g, u, y, { rows = 4, colours = ['#2f7fa8', '#286f98', '#205f88', '#184f78'], gap = 34, high = 9, pace = 1, to = 900 } = {}) {
  for (let r = 0; r < rows; r++) {
    const pts = []; for (let x = -20; x <= 620; x += 20) pts.push([x, y + r * gap + Math.sin(x * .034 + u * pace * (1 + r * .22) + r * 2) * (high + r)]);
    fill(g, [...pts, [620, to], [-20, to]], colours[r % colours.length]);
    stroke(g, pts, 'rgba(235,250,255,.35)', 3);
  }
}
export function ripples(g, u, x, y, { n = 3, reach: far = 90, rate = .5, rgb = '230,248,255' } = {}) {
  for (let i = 0; i < n; i++) { const k = (u * rate + i / n) % 1; g.strokeStyle = `rgba(${rgb},${.8 * (1 - k)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 10 + k * far, 3 + k * far * .3, 0, 0, 7); g.stroke(); }
}
export function wind(g, u, { n = 7, top = 150, bottom = 780, speed = 240, colour = 'rgba(255,255,255,.6)', alpha = 1 } = {}) {
  g.save(); g.globalAlpha *= alpha;
  for (let i = 0; i < n; i++) {
    const len = 90 + rnd(i) * 110, x = ((rnd(i + 5) * 900 + u * speed * (.6 + rnd(i + 2))) % 900) - 200, y = lerp(top, bottom, rnd(i + 9)) + Math.sin(u + i) * 12;
    stroke(g, [[x, y], [x + len * .5, y - 7], [x + len, y + 2]], colour, 3 + rnd(i + 4) * 2);
  }
  g.restore();
}
export function rain(g, u, { n = 46, alpha = 1, slant = 40 } = {}) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha; g.strokeStyle = 'rgba(215,230,255,.65)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < n; i++) { const k = (u * (1.1 + rnd(i) * .5) + rnd(i + 7)) % 1, x = rnd(i + 3) * 680 - k * slant, y = 60 + k * 840; g.moveTo(x, y); g.lineTo(x - slant * .06, y + 30); }
  g.stroke(); g.restore();
}
export const CLOUD = once(() => prop(240, 130, s => cloudShape(s, 118, 66, 1, C.white), 9));
export const GREY = once(() => prop(240, 130, s => cloudShape(s, 118, 66, 1, '#8f95ac'), 9));
export function drift(g, u, list, img = CLOUD()) { for (const [x, y, s, speed] of list) stamp(g, img, ((x + u * speed + 160) % 920 + 920) % 920 - 160, y, { s }); }
// sparks thrown outward from a blow, `age` seconds after it
export function sparks(g, age, x, y, { n = 12, reach: far = 90, life = .5, colours = [C.white, C.pale, '#ff9a3c'] } = {}) {
  const k = age / life; if (!(k >= 0 && k < 1)) return;
  many(n, i => { const a = i * 6.2832 / n + rnd(i), d = far * ease(k) * (.5 + rnd(i + 4) * .7); stroke(g, [[x + Math.cos(a) * d * .6, y + Math.sin(a) * d * .6], [x + Math.cos(a) * d, y + Math.sin(a) * d]], colours[i % colours.length], 5 * (1 - k)); });
}
export function bird(g, x, y, size, colour, u, seed = 0) {
  const lift = Math.sin(u * 9 + seed) * size * .7;
  fill(g, [[x, y], [x - size * 1.6, y - lift], [x - size * .5, y + size * .35]], colour); fill(g, [[x, y], [x + size * 1.6, y - lift], [x + size * .5, y + size * .35]], colour); dot(g, x, y + size * .15, size * .55, colour, size * .3);
}
export function butterfly(g, x, y, size, colour, u, seed = 0) {
  const open = Math.abs(Math.sin(u * 9 + seed)) * .75 + .25;
  g.save(); g.translate(x, y); g.rotate(Math.sin(u * 2 + seed) * .4);
  for (const d of [-1, 1]) { dot(g, d * size * open * .8, -size * .3, size * open, colour, size * .85); dot(g, d * size * open * .6, size * .55, size * open * .7, colour, size * .55); }
  stroke(g, [[0, -size * .8], [0, size * .9]], C.dark, size * .25); g.restore();
}
export function flower(g, x, y, r, colour, heart = C.gold, n = 6) { if (r <= 0) return; many(n, i => dot(g, x + Math.cos(i * 6.2832 / n) * r, y + Math.sin(i * 6.2832 / n) * r, r * .72, colour)); dot(g, x, y, r * .6, heart); }
// seconds since something that first happens at `first` and then every `gap` seconds
export const since0 = (u, first, gap) => (u < first ? Infinity : (u - first) % gap);

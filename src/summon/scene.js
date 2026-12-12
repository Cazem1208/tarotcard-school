// The kit every story summon is built from: timing, paper pieces and ambient motion.
import { W, H, FACE_W, FACE_H, clamp, ease, smooth, back, lerp, rnd, sheet, makePiece, put, dusk } from './paper';

export const C = {
  gold: '#e8b844', pale: '#f4d476', cream: '#f3e6c6', white: '#fffaf0', red: '#c22f34', wine: '#7d1630', dark: '#2a1720',
  blue: '#2f6f8f', deepBlue: '#1c3a70', sky: '#8fd4f0', green: '#3f7d5a', forest: '#2f5f46', grey: '#8d8578', stone: '#b8ae9c',
  silver: '#cfd6e4', steel: '#8f98b3', skin: '#e9b48a', brown: '#6b3a1c', wood: '#8a4a2a', wheat: '#e3b04a',
};

export const piece = (draw, depth = 9) => makePiece((c, shapes) => draw(shapes, c), depth);

export const starPath = (x, y, r, points = 8, turn = 0) => Array.from({ length: points * 2 }, (_, i) => {
  const a = i * Math.PI / points - Math.PI / 2 + turn, d = i % 2 ? r * 0.42 : r;
  return [x + Math.cos(a) * d, y + Math.sin(a) * d];
});
export const ringPath = (x, y, rx, ry = rx, from = 0, to = 6.2832) =>
  Array.from({ length: 41 }, (_, i) => { const a = lerp(from, to, i / 40); return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });

// A standing paper person with feet at (x, y). Arms are separate pieces so they can move.
export function person(s, x, y, h, { robe, trim = C.gold, skin = C.skin, hair = C.brown, long = false }) {
  const u = h / 100, P = pts => pts.map(([a, b]) => [x + a * u, y + b * u]);
  if (long) s.poly(P([[-13, -86], [13, -86], [19, -52], [0, -60], [-19, -52]]), hair);
  s.poly(P([[-13, -68], [13, -68], [24, -2], [-24, -2]]), robe);
  s.poly(P([[-4, -68], [4, -68], [7, -2], [-7, -2]]), trim);
  s.poly(P([[-14, -44], [14, -44], [15, -39], [-15, -39]]), trim);
  s.disc(x, y - 80 * u, 11 * u, skin, 12.5 * u);
  s.poly(P([[-12, -80], [-9, -93], [3, -95], [12, -87], [12, -79], [7, -87], [-6, -86]]), hair);
  for (const d of [-1, 1]) s.disc(x + d * 4.5 * u, y - 79 * u, 1.5 * u, C.dark);
  s.line(P([[-3.5, -73], [0, -71.5], [3.5, -73]]), '#a4545a', 1.4 * u);
}
export function arm(s, [sx, sy], [hx, hy], sleeve, width = 20) {
  const mx = lerp(sx, hx, .68), my = lerp(sy, hy, .68);
  s.line([[mx, my], [hx, hy]], C.skin, width * .62);
  s.line([[sx, sy], [mx, my]], sleeve, width);
  s.disc(hx, hy, width * .42, C.skin);
}
export function wing(s, x, y, dir, size, colour, inner) {
  const P = pts => pts.map(([a, b]) => [x + dir * a * size, y + b * size]);
  s.poly(P([[0, 0], [40, -55], [110, -92], [190, -70], [160, -44], [178, -18], [138, -6], [150, 24], [104, 28], [106, 58], [60, 48], [20, 36]]), colour);
  s.poly(P([[6, 6], [44, -34], [106, -60], [138, -48], [112, -28], [122, -8], [86, 4], [88, 26], [46, 30]]), inner);
}
export const cloudShape = (s, x, y, size, colour) => {
  for (const [a, b, r] of [[-70, 8, 34], [-28, -14, 48], [30, -6, 42], [72, 10, 28]]) s.disc(x + a * size, y + b * size, r * size, colour);
  s.poly([[x - 98 * size, y + 14 * size], [x + 96 * size, y + 14 * size], [x + 88 * size, y + 40 * size], [x - 90 * size, y + 40 * size]], colour);
};

/* ---- things drawn live, every frame ---- */
export function glow(g, x, y, r, colour, alpha = 1) {
  if (r <= 0 || alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha;
  const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, colour); q.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
export function rays(g, x, y, turn, colour, n = 14, reach = 760) {
  g.save(); g.translate(x, y); g.rotate(turn); g.fillStyle = colour;
  for (let i = 0; i < n; i++) { g.rotate(6.2832 / n); g.beginPath(); g.moveTo(0, 0); g.lineTo(-34, -reach); g.lineTo(34, -reach); g.fill(); }
  g.restore();
}
export function fill(g, points, colour) {
  g.fillStyle = colour; g.beginPath(); points.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fill();
}
export function stroke(g, points, colour, width) {
  g.strokeStyle = colour; g.lineWidth = width; g.lineCap = g.lineJoin = 'round';
  g.beginPath(); points.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke();
}
export const dot = (g, x, y, r, colour, ry = r) => { if (r > 0) { g.fillStyle = colour; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill(); } };
export const twinkle = (g, x, y, r, colour, turn = 0, points = 4) => { if (r > 0) fill(g, starPath(x, y, r, points, turn), colour); };
export const flame = (g, x, y, s, u, seed = 0) => {
  const f = 1 + Math.sin(u * 13 + seed) * .16, lean = Math.sin(u * 7 + seed * 2) * 5 * s;
  for (const [k, colour] of [[1, '#e8542a'], [.66, '#f7b733'], [.34, '#ffe9a0']]) fill(g, [[x - 15 * s * k, y], [x - 10 * s * k, y - 22 * s * k], [x + lean, y - 52 * s * k * f], [x + 11 * s * k, y - 20 * s * k], [x + 15 * s * k, y]], colour);
};
// Endless drifting bits: snow, petals, sparks. speed > 0 falls, speed < 0 rises.
export function motes(g, u, { n = 30, colours, speed = 30, sway = 14, size = 5, top = 130, bottom = 830, left = 10, right = 590, shape = 'dot', alpha = 1 }) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha *= clamp(alpha);
  const span = bottom - top;
  for (let i = 0; i < n; i++) {
    const y = top + ((rnd(i + 3) * span + u * speed * (.5 + rnd(i + 8))) % span + span) % span;
    const x = left + rnd(i + 17) * (right - left) + Math.sin(u * (.6 + rnd(i)) + i) * sway;
    const r = size * (.5 + rnd(i + 31)), colour = colours[i % colours.length];
    if (shape === 'star') twinkle(g, x, y, r * (1.2 + Math.sin(u * 3 + i) * .5), colour);
    else if (shape === 'petal') { g.save(); g.translate(x, y); g.rotate(u * (1 + rnd(i)) + i); dot(g, 0, 0, r * 1.5, colour, r * .7); g.restore(); }
    else dot(g, x, y, r, colour);
  }
  g.restore();
}

/*
 * A story summon. `build` cuts the paper once and returns paint(g, u), where u is seconds since
 * the summon began. Events are [time, sound, argument]; bursts are [time, x, y, colours].
 */
export function story({ sky, bannerAt, settleAt, faceAt = settleAt, sounds = [], bursts = [], shakes = [], flashes = [], build }) {
  return function create() {
    const paint = build();
    const background = makePiece(c => {
      const q = c.createLinearGradient(0, 0, 0, H); sky.forEach((colour, i) => q.addColorStop(i / (sky.length - 1), colour));
      c.fillStyle = q; c.fillRect(0, 0, W, H);
    }, 0);
    const whole = (g, u) => { g.drawImage(background, 0, 0); paint(g, u); };
    const events = [
      ...sounds.map(([at, name, arg]) => ({ at, run: fx => fx.sound(name, arg) })),
      ...bursts.map(([at, x, y, colours]) => ({ at, run: fx => fx.spray(x, y, 70, 440, 220, colours, 12) })),
    ].sort((a, b) => a.at - b.at);
    return {
      bannerAt, settleAt, events,
      paintFace(ctx) {
        const a = sheet(); whole(a.getContext('2d'), faceAt);
        ctx.drawImage(a, 40, 70, FACE_W, FACE_H, 0, 0, FACE_W, FACE_H);
      },
      draw(g, u, fx) {
        let q = 0;
        for (const [at, len, strength] of shakes) if (u >= at && u < at + len) q += strength * (1 - (u - at) / len);
        fx.shake(q);
        dusk(g, sky[0], '#0d0a1c');
        g.save(); g.globalAlpha = smooth(u / .7); whole(g, u); g.restore();
        const d = ease(u / .6);
        fx.footing(300, lerp(450, 862, d), lerp(320, 270, d), lerp(510, 56, d));
        fx.particles(700);
        for (const at of flashes) fx.flash(u - at, .4);
      },
    };
  };
}

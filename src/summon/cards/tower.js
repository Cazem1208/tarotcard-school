// XVI The Tower: built brick by brick, crowned, then struck by lightning.
import { W, H, FACE_W, FACE_H, clamp, ease, smooth, back, lerp, rnd, sheet, makePiece, put, dusk } from '../paper';

export function create() {
  let g;
  const nightStorm = makePiece((c, { poly, disc, line, mirror }) => {
    const s = c.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#0b0d22'); s.addColorStop(0.6, '#2b2a4f'); s.addColorStop(1, '#574a63');
    c.fillStyle = s; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) disc(rnd(i) * 600, rnd(i + 99) * 500, 1.2 + rnd(i + 7), '#cfd2ee');
  }, 0);
  const crag = makePiece((c, { poly, disc, line, mirror }) => {
    poly([[60, 870], [130, 760], [170, 772], [198, 692], [402, 692], [436, 760], [470, 748], [540, 870]], '#4a3f4f');
    poly([[198, 692], [250, 760], [230, 830], [160, 870], [60, 870], [130, 760], [170, 772]], '#5c4f61');
    poly([[402, 692], [352, 772], [392, 828], [440, 870], [540, 870], [470, 748], [436, 760]], '#3a3141');
  }, 14);
  const cloud = makePiece((c, { poly, disc, line, mirror }) => { for (const [x, y, r] of [[150, 190, 55], [210, 165, 72], [290, 185, 60], [345, 205, 42], [105, 215, 40]]) disc(x, y, r, '#3f3d63'); poly([[80, 205], [380, 205], [370, 248], [95, 250]], '#3f3d63'); }, 12);
  const COURSES = 13, BRICK_H = 34, BASE = 692, BUILD = 2.5;
  const bricks = [];
  for (let row = 0; row < COURSES; row++) {
    const half = 100 - row * 2, n = row % 2 ? 4 : 3, bw = half * 2 / n;
    const cuts = [-half]; if (row % 2) cuts.push(-half + bw / 2, -half + bw * 1.5, -half + bw * 2.5, -half + bw * 3.5); else cuts.push(-half + bw, -half + bw * 2);
    cuts.push(half);
    for (let i = 0; i < cuts.length - 1; i++) {
      const w = cuts[i + 1] - cuts[i]; if (w < 6) continue;
      const id = bricks.length, shade = ['#b9a68f', '#a8947f', '#c4b29a', '#9e8c7c'][(rnd(id) * 4) | 0];
      const img = makePiece((c, { poly, disc, line, mirror }) => { poly([[100, 100], [100 + w - 3, 101], [100 + w - 4, 100 + BRICK_H - 3], [101, 100 + BRICK_H - 4]], shade); }, 5, Math.ceil(w) + 120, BRICK_H + 120);
      bricks.push({ img, w, row, x: 300 + cuts[i], y: BASE - (row + 1) * BRICK_H, id });
    }
  }
  bricks.forEach((b, i) => b.at = 0.15 + BUILD * Math.pow(i / bricks.length, 0.72)); // the pace quickens as it rises
  const TOP = BASE - COURSES * BRICK_H, CROWN_AT = 0.15 + BUILD + 0.25, BOLT = CROWN_AT + 1.45, BREAK_ROW = 8;
  const goldCrown = makePiece((c, { poly, disc, line, mirror }) => { poly([[222, 250], [214, 168], [258, 210], [300, 140], [342, 210], [386, 168], [378, 250]], '#e8b844'); poly([[222, 232], [378, 232], [378, 258], [222, 258]], '#f4d476'); for (const x of [258, 300, 342]) disc(x, 245, 7, '#c0253c'); }, 10);
  const flame = makePiece((c, { poly, disc, line, mirror }) => { poly([[300, 200], [322, 245], [345, 230], [352, 285], [330, 320], [270, 320], [248, 285], [262, 238], [280, 252]], '#e8542a'); poly([[300, 238], [322, 285], [312, 315], [285, 315], [276, 284]], '#f7b733'); poly([[300, 272], [310, 300], [300, 314], [290, 300]], '#ffe9a0'); }, 8);
  const faller = makePiece((c, { poly, disc, line, mirror }) => { poly([[286, 290], [314, 290], [326, 345], [274, 345]], '#a0303c'); disc(300, 276, 15, '#e3a878'); poly([[284, 272], [288, 256], [314, 258], [317, 276], [305, 264]], '#4a2c1a'); line([[288, 298], [258, 276]], '#a0303c', 10); line([[312, 298], [342, 280]], '#a0303c', 10); line([[288, 342], [276, 384]], '#2f4a6a', 11); line([[312, 342], [330, 380]], '#2f4a6a', 11); }, 8);
  const BOLT_PATH = [[540, -20], [430, 110], [472, 122], [372, 212], [404, 220], [312, TOP + 6]];
  function brick(b, x, y, a = 0, s = 1) { g.save(); g.translate(x + b.w / 2, y + BRICK_H / 2); g.rotate(a); g.scale(s, s); g.drawImage(b.img, -100 - b.w / 2, -100 - BRICK_H / 2); g.restore(); }
  function windowSlot(x, y, lit) { g.fillStyle = '#241a2a'; g.beginPath(); g.moveTo(x - 13, y + 30); g.lineTo(x - 13, y); g.arc(x, y, 13, Math.PI, 0); g.lineTo(x + 13, y + 30); g.fill(); if (lit) { g.fillStyle = lit; g.fillRect(x - 8, y + 2, 16, 24); } }
  function fire(x, y, s, t, seed) { const f = 1 + Math.sin(t * 13 + seed) * 0.12; put(g, flame, { px: 300, py: 320, x: x - 300, y: y - 320, sx: s * (2 - f), sy: s * f, a: Math.sin(t * 9 + seed * 3) * 0.1 }); }
  const jag = () => { g.beginPath(); BOLT_PATH.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); };
  function towerScene(u) {
    const k = u - BOLT, falling = k > 0;
    g.drawImage(nightStorm, 0, 0);
    const storm = smooth((u - CROWN_AT - 0.2) / 1.0);
    put(g, cloud, { x: lerp(-420, -30, storm), y: -10 });
    put(g, cloud, { x: lerp(520, 190, storm), y: 30, sx: 1.1, sy: 0.9 });
    g.drawImage(crag, 0, 0);
    // bricks fly up out of the card, one by one
    for (const b of bricks) {
      if (u < b.at - 0.28) continue;
      const loose = falling && b.row >= BREAK_ROW;
      if (loose) {
        const out = (b.x + b.w / 2 - 300) * (2.2 + rnd(b.id) * 2) - 60 + rnd(b.id + 3) * 120, up = -160 - rnd(b.id + 5) * 340;
        brick(b, b.x + out * k, b.y + up * k + 520 * k * k, (rnd(b.id + 8) - 0.5) * 9 * k);
        continue;
      }
      const f = ease((u - b.at + 0.28) / 0.28);
      const fx = 300 - b.w / 2 + (rnd(b.id + 1) - 0.5) * 120, fy = 760;
      const jolt = falling && k < 0.6 ? Math.sin(k * 60 + b.id) * 6 * (1 - k / 0.6) : 0;
      brick(b, lerp(fx, b.x, f) + jolt, lerp(fy, b.y, f) - Math.sin(Math.PI * f) * 70, (1 - f) * (rnd(b.id + 2) - 0.5) * 3);
    }
    const done2 = i => u > bricks.find(b => b.row === i).at + 0.3;
    if (done2(1)) { g.fillStyle = '#241a2a'; g.beginPath(); g.moveTo(276, BASE); g.lineTo(276, BASE - 40); g.arc(300, BASE - 40, 24, Math.PI, 0); g.lineTo(324, BASE); g.fill(); }
    const lit = falling ? '#f7b733' : '#e9d28a';
    if (done2(5)) windowSlot(300, BASE - 5.4 * BRICK_H, lit);
    if (done2(10) && !falling) { windowSlot(262, BASE - 10.2 * BRICK_H, lit); windowSlot(338, BASE - 10.2 * BRICK_H, lit); }
    // the crown: pride set on top, then knocked off
    if (u > CROWN_AT) {
      if (!falling) { const d = back((u - CROWN_AT) / 0.5); put(g, goldCrown, { px: 300, py: 258, y: lerp(-360, TOP - 258, d) }); }
      else put(g, goldCrown, { px: 300, py: 220, x: -230 * k, y: TOP - 258 - 420 * k + 430 * k * k, a: -5 * k });
    }
    if (falling) {
      const top = BASE - BREAK_ROW * BRICK_H, grow = back(k / 0.5);
      g.fillStyle = '#241a2a'; g.beginPath(); g.moveTo(212, top + 4); [[232, -20], [252, 6], [278, -14], [300, 12], [330, -18], [356, 4], [388, -10]].forEach(([x, d]) => g.lineTo(x, top + d)); g.lineTo(386, top + 16); g.lineTo(214, top + 16); g.fill();
      fire(252, top + 14, 0.75 * grow, u, 1); fire(346, top + 12, 0.85 * grow, u, 4); fire(300, top + 16, 1.25 * grow, u, 7);
      fire(300, BASE - 4.9 * BRICK_H, 0.3 * grow, u, 9);
      for (const [side, delay] of [[-1, 0.15], [1, 0.4]]) {
        const f = k - delay; if (f <= 0) continue;
        put(g, faller, { px: 300, py: 320, x: side * (70 + 130 * ease(f / 1.6)), y: top - 320 + 30 + 90 * f * f, a: side * (1.6 + f * 1.4), alpha: 1 - clamp((f - 1.8) / 0.4) });
      }
      if (k < 0.55) {
        g.save(); g.globalAlpha = 1 - clamp((k - 0.25) / 0.3); g.lineJoin = g.lineCap = 'round';
        g.shadowColor = '#bfe3ff'; g.shadowBlur = 40; g.strokeStyle = '#fff6b0'; g.lineWidth = 22; jag(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 8; jag(); g.stroke(); g.restore();
      }
      g.strokeStyle = 'rgba(190,200,255,.35)'; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i < 90; i++) { const x = (rnd(i) * 800 - k * 220) % 700, y = (rnd(i + 50) * 900 + k * (900 + rnd(i) * 500)) % 900; g.moveTo((x + 700) % 700 - 50, y); g.lineTo((x + 700) % 700 - 62, y + 26); }
      g.stroke();
    }
  }

  const chime = [523, 659, 784, 1047];
  const events = bricks.filter((_, i) => i % 2 === 0).map(b => ({ at: b.at, run: fx => fx.sound('thunk', b.id / bricks.length) }));
  events.push(
    { at: CROWN_AT + 0.25, run: fx => fx.sound('chime', chime) },
    { at: CROWN_AT + 0.5, run: fx => fx.sound('rumble') },
    { at: BOLT, run(fx) { fx.sound('thunder'); fx.spray(312, TOP + 20, 110, 560, 200, ['#f7b733', '#e8542a', '#b9a68f', '#fff6b0'], 13); } },
  );

  return {
    bannerAt: BOLT + 1.0, settleAt: BOLT + 2.5, events,
    // the printed card shows the moment of the strike
    paintFace(ctx) {
      const a = sheet(); g = a.getContext('2d'); towerScene(BOLT + 0.34);
      ctx.drawImage(a, 40, 40, FACE_W, FACE_H, 0, 0, FACE_W, FACE_H);
    },
    draw(ctx, u, fx) {
      g = ctx;
      const k = u - BOLT;
      fx.shake(k > 0 && k < 1.1 ? 38 * Math.pow(1 - k / 1.1, 2) : 0);
      dusk(g, u > 0 ? '#2b2a4f' : '#2b2455', '#0d0a1c');
      g.save(); g.globalAlpha = smooth(u / 0.5); towerScene(u); g.restore();
      // the card slips down under the rock and becomes its footing
      const d = ease(u / 0.6);
      fx.footing(300, lerp(450, 862, d), lerp(320, 270, d), lerp(510, 56, d));
      fx.particles(800);
      fx.flash(k, 0.45);
    },
  };
}

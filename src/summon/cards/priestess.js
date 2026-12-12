// II The High Priestess: between the two pillars, the veil parts just enough to show the sea.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#0a1238', '#24508a', '#4f8fae'], bannerAt: 2.6, settleAt: 4.0,
  sounds: [[0.1, 'unfold'], [1.2, 'chime', [392, 466]], [2.2, 'chime', [523, 622, 784]], [2.6, 'stream']],
  build() {
    const pillar = (x, body, mark) => piece(s => { s.poly([[x - 48, 250], [x + 48, 250], [x + 48, 800], [x - 48, 800]], body); s.disc(x, 244, 68, C.grey, 24); s.disc(x, 800, 70, C.grey, 24); s.poly([[x - 34, 180], [x + 34, 180], [x + 48, 232], [x - 48, 232]], C.stone); for (const d of [-20, 0, 20]) s.line([[x + d, 280], [x + d, 770]], mark, 5); }, 14);
    const left = pillar(92, C.dark, '#4a3040'), right = pillar(508, C.cream, C.stone);
    const veilSide = dir => piece(s => {
      const P = pts => pts.map(([a, b]) => [300 + dir * a, b]);
      s.poly(P([[0, 250], [164, 250], [164, 690], [0, 690]]), '#5a4a8a');
      for (const [a, b] of [[40, 300], [110, 340], [56, 420], [128, 470], [36, 540], [104, 590], [60, 650]]) { s.disc(300 + dir * a, b, 20, C.red, 23); s.poly(P([[a - 9, b - 20], [a, b - 36], [a + 9, b - 20]]), C.red); for (const [c, d] of [[-7, -4], [6, -2], [0, 9]]) s.disc(300 + dir * a + c, b + d, 4, C.pale); }
      for (const b of [370, 500, 620]) s.disc(300 + dir * 84, b, 26, C.forest, 12);
    }, 8);
    const veilL = veilSide(-1), veilR = veilSide(1);
    const rail = piece(s => s.line([[130, 250], [470, 250]], C.gold, 15), 8);
    const priestess = piece(s => {
      s.poly([[250, 430], [350, 430], [384, 620], [452, 780], [150, 790], [220, 620]], C.sky);
      s.poly([[266, 430], [334, 430], [346, 610], [392, 782], [222, 786], [258, 610]], C.white);
      s.disc(300, 386, 38, '#f0c8a8', 46); s.poly([[262, 372], [268, 336], [332, 336], [338, 372], [350, 470], [330, 452], [322, 366], [278, 366], [270, 452], [250, 470]], C.dark);
      s.disc(286, 390, 4, C.dark); s.disc(314, 390, 4, C.dark); s.line([[290, 410], [300, 413], [310, 410]], '#a4545a', 4);
      s.poly([[232, 340], [252, 290], [262, 322], [300, 304], [338, 322], [348, 290], [368, 340], [318, 334], [282, 334]], C.silver); s.disc(300, 306, 25, C.white);
      s.line([[300, 452], [300, 530]], C.gold, 12); s.line([[272, 478], [328, 478]], C.gold, 12);
      s.poly([[232, 548], [368, 540], [372, 590], [236, 598]], C.cream); for (const x of [232, 370]) s.disc(x, 571, 13, C.wood, 28); s.line([[262, 570], [342, 564]], C.brown, 6);
      s.disc(256, 576, 15, '#f0c8a8'); s.disc(350, 570, 15, '#f0c8a8');
    }, 12);
    // a crescent: the outer edge, then back along a shallower inner edge
    const moon = piece(s => s.poly([...ringPath(214, 744, 72, 72, -.2, 3.34), ...ringPath(214, 700, 82, 78, 2.62, .52)], C.pale), 9);
    return (g, u) => {
      for (let i = 0; i < 40; i++) twinkle(g, rnd(i) * 600, 130 + rnd(i + 9) * 200, 3 + 3 * Math.max(0, Math.sin(u * 2 + i)), '#dbe6ff');
      // the sea she guards, seen only when the veil parts
      for (let r = 0; r < 9; r++) fill(g, [[136, 900], ...Array.from({ length: 21 }, (_, i) => [136 + i * 16.4, 440 + r * 34 + Math.sin(i * .9 + u * (1.2 + r * .1) + r) * 7]), [464, 900]], r % 2 ? '#2f7fa8' : '#1f5f88');
      glow(g, 300, 400, 170, '#dff4ff', .5);
      const part = smooth((u - 2.3) / 1.4) * (58 + Math.sin(u * .9) * 7), drop = ease((u - .5) / .8);
      g.save(); g.translate(0, (1 - drop) * -520);
      for (const [img, dir] of [[veilL, -1], [veilR, 1]]) { const x = 300 + dir * 164; g.save(); g.translate(x, 0); g.scale(1 - part / 164, 1); g.translate(-x, 0); put(g, img, { px: x, py: 250, a: dir * Math.sin(u * 1.4 + dir) * .008 }); g.restore(); }
      g.drawImage(rail, 0, 0); g.restore();
      const up = ease(u / .7);
      g.drawImage(left, -(1 - up) * 220, 0); g.drawImage(right, (1 - up) * 220, 0);
      const seen = smooth((u - 1.2) / 1.0);
      g.save(); g.globalAlpha *= seen; glow(g, 300, 330, 90 + Math.sin(u * 2) * 8, '#eef6ff'); g.translate(0, (1 - seen) * 24 + Math.sin(u * 1.3) * 2); g.drawImage(priestess, 0, 0); g.restore();
      const lit = back((u - 2.2) / .6);
      if (u > 2.2) { glow(g, 190, 760, 120 + Math.sin(u * 2.5) * 10, '#fff6c8', .8); put(g, moon, { px: 214, py: 750, sx: lit, sy: lit }); }
      motes(g, u, { n: 16, colours: ['#dff4ff'], speed: -18, size: 3.5, alpha: seen });
    };
  },
});

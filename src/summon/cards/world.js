// XXI The World: the wreath closes into a full circle and she dances inside it.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#1c3a70', '#2f6f8f', '#8fd4f0'], bannerAt: 3.3, settleAt: 4.6,
  sounds: [[0.1, 'unfold'], [0.6, 'chime', [392]], [1.0, 'chime', [494]], [1.4, 'chime', [587]], [1.8, 'chime', [740]], [2.6, 'slam'], [3.2, 'chime', [523, 784, 1047, 1568]]],
  bursts: [[2.6, 300, 176, [C.red, C.pale, C.white]], [2.6, 300, 768, [C.red, C.pale, C.white]]], flashes: [2.6],
  build() {
    const leaf = colour => piece(s => { s.poly([[300, 414], [324, 440], [318, 474], [300, 490], [282, 474], [276, 440]], colour); s.line([[300, 424], [300, 480]], C.pale, 3); }, 6);
    const leaves = [leaf(C.green), leaf(C.forest), leaf('#5a9a5a')];
    const dancer = piece(s => {
      s.line([[302, 530], [318, 620], [306, 668]], C.skin, 25); s.line([[292, 528], [262, 600], [330, 628]], C.skin, 23);
      s.poly([[276, 420], [326, 420], [318, 476], [330, 540], [272, 540], [286, 476]], C.skin);
      s.disc(300, 382, 31, C.skin, 36); s.poly([[266, 380], [272, 346], [300, 334], [330, 346], [338, 380], [356, 452], [328, 426], [322, 374], [280, 374], [272, 426], [246, 452]], C.wheat);
      s.disc(289, 384, 4, C.dark); s.disc(313, 384, 4, C.dark); s.line([[290, 400], [301, 406], [312, 400]], '#a4545a', 4);
      for (let i = 0; i < 7; i++) s.disc(274 + i * 9, 352 - Math.sin(i / 6 * 3.14) * 14, 7, i % 2 ? C.pale : C.green);
    }, 10);
    const armOf = d => piece(s => { arm(s, [300 + d * 24, 436], [300 + d * 92, 436], C.skin, 17); s.line([[300 + d * 92, 476], [300 + d * 92, 384]], C.cream, 11); s.disc(300 + d * 92, 476, 7, C.gold); s.disc(300 + d * 92, 384, 7, C.gold); }, 8);
    const armL = armOf(-1), armR = armOf(1);
    const bow = piece(s => { s.poly([[262, 470], [338, 512], [338, 470], [262, 512]], C.red); s.disc(300, 491, 9, C.wine); }, 7);
    // the same four watchers as on the Wheel, now at peace
    const watcher = (x, y, face, hair, extra) => piece(s => { s.disc(x, y, 36, hair); s.disc(x, y + 4, 26, face); for (const d of [-9, 9]) s.line([[x + d - 6, y], [x + d, y + 4], [x + d + 6, y]], C.dark, 4); extra(s, x, y); cloudShape(s, x, y + 44, .74, C.white); }, 9);
    const watchers = [
      [96, 204, watcher(96, 204, C.skin, C.wheat, (s, x, y) => s.line([[x - 8, y + 18], [x + 8, y + 18]], C.wine, 4))],
      [504, 204, watcher(504, 204, C.white, C.brown, (s, x, y) => s.poly([[x - 9, y + 10], [x + 9, y + 10], [x, y + 30]], C.gold))],
      [96, 738, watcher(96, 738, '#eab054', '#a8501e', (s, x, y) => s.poly([[x - 8, y + 12], [x + 8, y + 12], [x, y + 22]], C.dark))],
      [504, 738, watcher(504, 738, C.stone, C.wood, (s, x, y) => { for (const d of [-1, 1]) s.line([[x + d * 20, y - 22], [x + d * 44, y - 38], [x + d * 42, y - 54]], C.cream, 8); s.disc(x, y + 18, 14, C.skin, 9); })],
    ];
    const COUNT = 46;
    return (g, u) => {
      for (let i = 0; i < 40; i++) twinkle(g, rnd(i + 11) * 600, 130 + rnd(i + 21) * 700, 2 + 3 * Math.max(0, Math.sin(u * 2 + i)), '#eafaff');
      const whole = smooth((u - 2.6) / .5);
      glow(g, 300, 472, 300 + Math.sin(u * 2) * 14, '#fff6c8', .45 + .5 * whole);
      rays(g, 300, 472, u * .09, `rgba(255,245,200,${.16 * whole})`);
      // the wreath is laid leaf by leaf from both sides until the circle is complete
      for (let i = 0; i < COUNT; i++) {
        const order = Math.min(i, COUNT - i) / (COUNT / 2), at = .5 + order * 1.9, t = back((u - at) / .4); if (u < at) continue;
        const a = i / COUNT * 6.2832 + Math.PI / 2 + u * .06, x = 300 + Math.cos(a) * 184, y = 472 + Math.sin(a) * 268;
        put(g, leaves[i % 3], { px: 300, py: 452, x: x - 300, y: y - 452, sx: t * 1.15, sy: t * 1.15, a: Math.atan2(Math.cos(a) * 268, -Math.sin(a) * 184) + (i % 2 ? .5 : -.5) });
      }
      const tie = back((u - 2.6) / .5);
      if (u > 2.6) for (const y of [204, 740]) put(g, bow, { px: 300, py: 491, y: y - 491, sx: tie, sy: tie });
      const come = back((u - 1.3) / .8), sway = Math.sin(u * 1.8);
      if (u > 1.3) {
        g.save(); g.translate(300, 500 + sway * 8); g.scale(come, come); g.rotate(sway * .05); g.translate(-300, -500);
        g.drawImage(dancer, 0, 0); put(g, armL, { px: 276, py: 436, a: Math.sin(u * 1.8 + .6) * .2 }); put(g, armR, { px: 324, py: 436, a: Math.sin(u * 1.8 + 2.4) * .2 });
        // the sash circles around her
        const sash = Array.from({ length: 24 }, (_, i) => { const t = i / 23; return [228 + t * 150 + Math.sin(t * 5 + u * 3) * 24, 640 - t * 204 + Math.sin(t * 7 - u * 4) * 20 * (1 - t * .5)]; });
        stroke(g, sash, '#7d4a9a', 24); stroke(g, sash, '#a86ac0', 9);
        g.restore();
      }
      watchers.forEach(([x, y, img], i) => { const d = 2.7 + i * .15, t = back((u - d) / .5); if (u > d) put(g, img, { px: x, py: y, sx: t, sy: t, y: Math.sin(u * 1.6 + i * 1.5) * 5 }); });
      motes(g, u, { n: 30, colours: [C.pale, C.white, '#f7c6cf'], speed: 28, sway: 34, size: 5.5, shape: 'petal', alpha: whole });
    };
  },
});

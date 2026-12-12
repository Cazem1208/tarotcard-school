// XII The Hanged Man: he swings into stillness on a living tree, and light gathers round his head.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#b9c1d6', '#8fa0b8', '#6f675d'], bannerAt: 3.4, settleAt: 4.6,
  sounds: [[0.1, 'unfold'], [0.9, 'thunk', .2], [2.6, 'chime', [330, 440]], [3.3, 'chime', [523, 659, 880]]],
  build() {
    const land = piece(s => { s.poly([[0, 720], [160, 690], [360, 730], [600, 700], [600, 900], [0, 900]], C.forest); s.poly([[0, 800], [240, 770], [600, 800], [600, 900], [0, 900]], C.green); }, 12);
    const tree = piece(s => { s.line([[300, 800], [306, 560], [294, 380], [300, 210]], C.wood, 46); s.line([[92, 220], [200, 210], [300, 214], [410, 206], [508, 222]], C.wood, 38); s.line([[294, 760], [240, 806]], C.wood, 22); s.line([[310, 760], [366, 806]], C.wood, 22); for (const y of [320, 470, 640]) s.line([[288, y], [304, y + 40]], C.brown, 5); }, 14);
    const man = piece(s => {
      s.line([[300, 262], [300, 330]], C.cream, 8);
      s.line([[298, 326], [298, 430], [300, 486]], C.red, 28); s.line([[304, 404], [366, 366], [310, 330]], C.red, 24); s.disc(298, 326, 17, C.wood);
      s.poly([[262, 476], [338, 476], [348, 600], [252, 600]], C.blue); s.line([[264, 494], [336, 494]], C.gold, 10);
      s.line([[266, 590], [238, 520], [292, 490]], C.blue, 19); s.line([[334, 590], [362, 520], [308, 490]], C.blue, 19);
      s.disc(300, 640, 34, C.skin, 38); s.poly([[268, 650], [276, 682], [300, 700], [324, 682], [332, 650], [318, 668], [282, 668]], C.wheat);
      for (const x of [287, 313]) s.line([[x - 7, 640], [x, 636], [x + 7, 640]], C.dark, 4); s.line([[290, 622], [300, 618], [310, 622]], '#a4545a', 4);
    }, 10);
    return (g, u) => {
      for (let i = 0; i < 4; i++) { const x = ((u * (9 + i * 3) + i * 230) % 860) - 130; g.save(); g.globalAlpha *= .6; dot(g, x, 200 + i * 96, 76, C.white, 18); g.restore(); }
      g.drawImage(land, 0, 0);
      // the tree grows up out of the ground, and keeps putting out leaves
      const grow = ease(u / 1.0);
      g.save(); g.translate(300, 810); g.scale(1, Math.max(.02, grow)); g.translate(-300, -810); g.drawImage(tree, 0, 0); g.restore();
      for (let i = 0; i < 34; i++) {
        const t = back((u - .9 - rnd(i) * 2.4) / .5); if (t <= 0) continue;
        const x = 92 + i * 12.6 + (rnd(i + 3) - .5) * 14, y = 196 - rnd(i + 6) * 40 + Math.sin(u * 2 + i) * 3;
        g.save(); g.translate(x, y); g.rotate((rnd(i + 9) - .5) * 2 + Math.sin(u * 1.5 + i) * .12); dot(g, 0, 0, 19 * t, i % 3 ? C.green : '#7aa84a', 10 * t); g.restore();
      }
      const t = Math.max(0, u - .9), swing = u < .9 ? 1.1 : 1.1 * Math.cos(t * 3.2) * Math.exp(-t / .8) + Math.sin(u * 1.3) * .035;
      const halo = smooth((u - 2.5) / .9);
      if (u > .7) {
        g.save(); g.globalAlpha *= clamp((u - .7) / .25); g.translate(300, 230); g.rotate(swing); g.translate(-300, -230);
        if (halo > 0) { glow(g, 300, 646, 150 * halo, '#fff6b0'); for (let i = 0; i < 16; i++) { const a = i * .3927 + u * .2; stroke(g, [[300 + Math.cos(a) * 52, 646 + Math.sin(a) * 52], [300 + Math.cos(a) * (70 + (i % 2) * 18) * halo, 646 + Math.sin(a) * (70 + (i % 2) * 18) * halo]], C.pale, 7); } dot(g, 300, 646, 52 * halo, 'rgba(255,224,130,.75)'); }
        g.drawImage(man, 0, 0); g.restore();
      }
      motes(g, u, { n: 20, colours: ['#7aa84a', C.pale], speed: 22, sway: 36, size: 6, shape: 'petal', alpha: smooth((u - 2.6) / .8) });
    };
  },
});

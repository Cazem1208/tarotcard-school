// VIII Strength: a roaring lion is calmed by patient hands, not by force.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#f7d265', '#f2b45a', '#e8923c'], bannerAt: 3.1, settleAt: 4.3,
  sounds: [[0.1, 'unfold'], [0.6, 'rumble'], [1.1, 'thunder'], [2.4, 'chime', [392, 494]], [3.0, 'chime', [523, 659, 784, 988]]],
  shakes: [[1.0, .9, 30]], bursts: [[3.0, 310, 300, [C.pale, C.white]]],
  build() {
    const hills = piece(s => { s.poly([[0, 560], [180, 440], [330, 560], [470, 460], [600, 540], [600, 900], [0, 900]], '#c2702f'); s.poly([[0, 660], [200, 610], [420, 680], [600, 630], [600, 900], [0, 900]], C.green); }, 12);
    const body = piece(s => { s.disc(390, 700, 150, '#d98a32', 84); s.disc(486, 718, 68, '#c87a28', 62); for (const x of [252, 322]) { s.disc(x, 786, 34, '#e09a44', 22); for (const d of [-12, 0, 12]) s.line([[x + d, 790], [x + d, 802]], C.brown, 3); } }, 13);
    const mane = piece(s => { s.poly(starPath(272, 640, 138, 18), '#a8501e'); s.poly(starPath(272, 640, 108, 16, .2), '#c2602a'); }, 12);
    const face = piece(s => {
      for (const x of [212, 332]) { s.disc(x, 574, 26, '#e8a23c'); s.disc(x, 574, 12, C.wine); }
      s.disc(272, 646, 76, '#eab054', 74); s.disc(248, 678, 30, C.cream, 26); s.disc(296, 678, 30, C.cream, 26); s.poly([[252, 650], [292, 650], [272, 674]], C.dark);
    }, 9);
    const woman = piece(s => {
      s.poly([[428, 440], [500, 440], [536, 700], [574, 800], [420, 800], [440, 620]], C.white); s.line([[434, 540], [500, 540]], C.red, 11);
      s.disc(462, 402, 34, C.skin, 40); s.poly([[428, 396], [436, 362], [466, 350], [494, 364], [504, 420], [526, 500], [486, 456], [488, 388], [440, 388]], C.wheat);
      s.disc(448, 406, 4, C.dark); s.disc(472, 406, 4, C.dark); s.line([[452, 424], [462, 429], [472, 423]], '#a4545a', 4);
      for (let i = 0; i < 9; i++) s.disc(430 + i * 8.5, 366 - Math.sin(i / 8 * 3.14) * 16, 8, i % 2 ? '#f29ab0' : C.white);
    }, 10);
    const hands = piece(s => { arm(s, [434, 462], [318, 588], C.white, 26); arm(s, [444, 500], [344, 690], C.white, 24); }, 7);
    return (g, u) => {
      rays(g, 300, 380, u * .1, 'rgba(255,255,255,.16)');
      g.drawImage(hills, 0, 0);
      const calm = smooth((u - 2.0) / .9), wild = 1 - calm, roar = smooth((u - .9) / .25) * (1 - smooth((u - 1.8) / .4));
      // the tail lashes, then only sways
      const lash = Math.sin(u * (2 + wild * 9)) * (14 + wild * 40);
      stroke(g, [[520, 700], [566, 660 - lash * .3], [574 + lash * .3, 590], [548 + lash, 548]], '#c87a28', 18); dot(g, 548 + lash, 546, 24, '#a8501e');
      g.drawImage(body, 0, 0);
      const shiver = Math.sin(u * 40) * 4 * roar, nod = calm * 26;
      g.save(); g.translate(shiver, nod + Math.sin(u * 2) * 2);
      put(g, mane, { px: 272, py: 640, sx: 1 + roar * .16, sy: 1 + roar * .16, a: Math.sin(u * 30) * .03 * roar }); g.drawImage(face, 0, 0);
      for (const x of [244, 300]) {
        if (calm > .6) stroke(g, [[x - 14, 624], [x, 632], [x + 14, 624]], C.dark, 6);
        else { dot(g, x, 624, 11, C.white); dot(g, x, 624, 6, C.dark); stroke(g, [[x - 16, 604 + (x < 272 ? -4 : 8) * wild], [x + 16, 604 + (x < 272 ? 8 : -4) * wild]], C.brown, 7); }
      }
      dot(g, 272, 696, 20 + 6 * roar, C.wine, 4 + 30 * roar);
      if (roar > .4) for (const x of [258, 286]) fill(g, [[x - 6, 680], [x + 6, 680], [x, 698]], C.white);
      if (calm > .8) dot(g, 272, 704 + Math.sin(u * 3) * 2, 11, '#e8707a', 8);
      g.restore();
      const near = ease((u - 1.3) / 1.0);
      g.save(); g.translate(lerp(300, 0, near), Math.sin(u * 1.7) * 2); g.drawImage(woman, 0, 0); g.drawImage(hands, 0, nod * .5); g.restore();
      const k = clamp((u - 2.9) / .7);
      if (k > 0) { const loop = Array.from({ length: Math.ceil(64 * k) + 1 }, (_, i) => { const a = i / 64 * 6.2832; return [462 + Math.sin(a) * 58, 306 + Math.sin(a * 2) * 19 + Math.sin(u * 2) * 3]; }); glow(g, 462, 306, 90, '#fff6b0', .7); stroke(g, loop, C.white, 12); stroke(g, loop, C.gold, 6); }
      for (let i = 0; i < 12; i++) { const f = back((u - 2.4 - i * .09) / .5); if (f <= 0) continue; const x = 24 + i * 50, y = 815 + rnd(i) * 26; for (let p = 0; p < 5; p++) dot(g, x + Math.cos(p * 1.256 + u * .3) * 11 * f, y + Math.sin(p * 1.256 + u * .3) * 11 * f, 9 * f, i % 2 ? C.white : C.red); dot(g, x, y, 6 * f, C.gold); }
      motes(g, u, { n: 22, colours: [C.white, C.pale], speed: -20, size: 4, alpha: calm });
    };
  },
});

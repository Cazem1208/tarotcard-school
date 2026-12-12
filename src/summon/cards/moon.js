// XVIII The Moon: in shifting light a dog and a wolf howl, and something climbs out of the deep.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#0d0a1c', '#1c3a70', '#2b2455'], bannerAt: 3.2, settleAt: 4.4,
  sounds: [[0.1, 'unfold'], [0.9, 'chime', [330, 392]], [1.7, 'rumble'], [2.4, 'stream'], [3.0, 'chime', [440, 523, 622]]],
  build() {
    const land = piece(s => { s.poly([[0, 640], [180, 600], [300, 620], [430, 596], [600, 640], [600, 900], [0, 900]], '#24504a'); s.poly([[296, 614], [310, 614], [350, 668], [280, 726], [340, 790], [250, 790], [228, 724], [316, 668]], C.stone); }, 10);
    const towers = piece(s => { for (const x of [92, 508]) { s.poly([[x - 40, 640], [x - 34, 420], [x + 34, 420], [x + 40, 640]], C.grey); s.poly([[x - 44, 420], [x, 372], [x + 44, 420]], '#5c4f61'); s.disc(x, 466, 10, C.dark, 20); } }, 12);
    const beast = (x, dir, coat, belly) => piece(s => {
      s.disc(x, 700, 30, coat, 46); s.disc(x + dir * 6, 710, 16, belly, 30);
      s.poly([[x - dir * 6, 670], [x + dir * 4, 620], [x + dir * 34, 590], [x + dir * 58, 574], [x + dir * 46, 604], [x + dir * 24, 632], [x + dir * 22, 672]], coat);
      s.poly([[x + dir * 8, 622], [x - dir * 8, 590], [x + dir * 26, 602]], coat); s.disc(x + dir * 32, 604, 4, C.dark);
      s.line([[x + dir * 10, 724], [x + dir * 24, 756]], coat, 12); s.line([[x - dir * 16, 728], [x - dir * 10, 756]], coat, 12); s.line([[x - dir * 24, 716], [x - dir * 62, 690]], coat, 14);
    }, 11);
    const dog = beast(150, 1, C.cream, C.white), wolf = beast(450, -1, C.steel, C.silver);
    const crayfish = piece(s => {
      s.disc(300, 812, 26, C.red, 40); for (const y of [818, 832, 846]) s.line([[278, y], [322, y]], C.wine, 4); s.poly([[282, 848], [300, 872], [318, 848]], C.red);
      for (const d of [-1, 1]) { s.line([[300 + d * 18, 792], [300 + d * 52, 768]], C.red, 10); s.disc(300 + d * 60, 756, 17, C.red, 21); s.poly([[300 + d * 56, 752], [300 + d * 66, 730], [300 + d * 70, 756]], '#24508a'); for (const y of [806, 822, 836]) s.line([[300 + d * 22, y], [300 + d * 48, y + 12]], C.wine, 5); s.line([[300 + d * 8, 776], [300 + d * 22, 736]], C.wine, 3); s.disc(300 + d * 9, 780, 4, C.dark); }
    }, 8);
    return (g, u) => {
      for (let i = 0; i < 36; i++) twinkle(g, rnd(i + 4) * 600, 130 + rnd(i + 8) * 300, 2 + 3 * Math.max(0, Math.sin(u * 2 + i)), '#dbe6ff');
      const up = ease((u - .2) / 1.1), my = lerp(640, 262, up);
      glow(g, 300, my, 230 + Math.sin(u * 1.2) * 20, '#fff3b0', .8);
      for (let i = 0; i < 24; i++) { const a = i * .2618 + u * .08, reach = 112 + (i % 2) * 30 + Math.sin(u * 3 + i) * 8; stroke(g, [[300 + Math.cos(a) * 98, my + Math.sin(a) * 98], [300 + Math.cos(a) * reach, my + Math.sin(a) * reach]], C.pale, 6); }
      dot(g, 300, my, 92, C.pale);
      // a sleeping face that the changing light half hides
      stroke(g, [[300, my - 48], [322, my - 8], [334, my + 8], [306, my + 16]], '#b8862f', 5); stroke(g, ringPath(336, my - 30, 18, 9, .2, 2.9), C.brown, 5); stroke(g, ringPath(318, my + 44, 20, 8, .3, 2.8), C.brown, 5);
      g.save(); g.globalAlpha *= .5 + .18 * Math.sin(u * .9); dot(g, 248 + Math.sin(u * .7) * 14, my, 58, '#b8862f', 90); g.restore();
      for (let i = 0; i < 12; i++) { const p = (u * .3 + rnd(i)) % 1, x = 200 + rnd(i + 30) * 200, y = my + 100 + p * 190; if (up > .9) dot(g, x, y, 5 * (1 - p), C.pale, 10 * (1 - p)); }
      g.drawImage(land, 0, 0);
      const tall = ease((u - .6) / .8); g.drawImage(towers, 0, (1 - tall) * 280);
      const howl = smooth((u - 1.7) / .4);
      for (const [img, x, dir, d] of [[dog, 150, 1, 1.1], [wolf, 450, -1, 1.3]]) {
        const come = back((u - d) / .6); if (u < d) continue;
        put(g, img, { px: x, py: 756, x: -dir * (1 - come) * 300, a: -dir * howl * (.08 + .07 * Math.max(0, Math.sin(u * 2.2 + dir))) });
        if (howl > .5) for (let i = 0; i < 3; i++) { const r = (u * .8 + i / 3) % 1; g.strokeStyle = `rgba(230,240,255,${(1 - r) * .7})`; g.lineWidth = 4; g.beginPath(); g.arc(x + dir * 62, 570, 12 + r * 50, dir > 0 ? -1.3 : 3.6, dir > 0 ? .1 : 5); g.stroke(); }
      }
      dot(g, 300, 850, 150, '#1f5f88', 62);
      const crawl = ease((u - 2.2) / 1.4);
      if (u > 2.2) put(g, crayfish, { px: 300, py: 812, y: lerp(90, -18, crawl) + Math.sin(u * 5) * 3, x: Math.sin(u * 2.6) * 7, a: Math.sin(u * 3.2) * .06, alpha: clamp((u - 2.2) / .5) });
      for (let i = 0; i < 3; i++) { const r = (u * .45 + i / 3) % 1; if (u > 2.2) { g.strokeStyle = `rgba(220,245,255,${1 - r})`; g.lineWidth = 3; g.beginPath(); g.ellipse(300, 848, 36 + r * 110, 10 + r * 34, 0, 0, 7); g.stroke(); } }
      // fog that keeps changing what can be seen
      for (let i = 0; i < 7; i++) { const x = ((i * 130 + u * (14 + i * 3)) % 860) - 130; g.save(); g.globalAlpha *= .16; dot(g, x, 560 + (i % 3) * 66, 120, '#dbe6ff', 26); g.restore(); }
    };
  },
});

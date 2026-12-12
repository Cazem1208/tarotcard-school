// VII The Chariot: two sphinxes pull apart until will alone turns them one way, then it drives.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#1c3a70', '#4f8fae', '#f2b45a'], bannerAt: 2.9, settleAt: 4.0,
  sounds: [[0.1, 'unfold'], [0.7, 'rumble'], [2.2, 'slam'], [2.4, 'chime', [392, 523, 659, 784]]],
  bursts: [[2.2, 300, 760, [C.pale, C.stone, C.white]]], shakes: [[.7, 1.2, 9], [2.2, .5, 20]], flashes: [2.2],
  build() {
    const city = piece(s => { for (let i = 0; i < 13; i++) { const x = i * 48, h = 70 + rnd(i) * 130; s.poly([[x, 620], [x, 620 - h], [x + 22, 620 - h - 26], [x + 44, 620 - h], [x + 44, 620]], i % 2 ? '#8a6a7a' : '#a4845a'); } }, 7);
    const ground = piece(s => { s.poly([[0, 610], [600, 610], [600, 900], [0, 900]], '#9a7a4a'); s.poly([[240, 610], [360, 610], [560, 900], [40, 900]], '#b8966a'); }, 10);
    const car = piece(s => {
      s.poly([[182, 470], [418, 470], [396, 650], [204, 650]], C.grey); s.poly([[182, 470], [418, 470], [414, 500], [186, 500]], C.gold);
      s.poly(starPath(300, 568, 46, 8), C.pale); s.disc(300, 568, 15, C.red);
      for (const x of [196, 404]) s.line([[x, 476], [x, 250]], C.gold, 13);
    }, 14);
    const canopy = piece(s => { s.poly([[154, 232], [446, 232], [428, 292], [172, 292]], C.deepBlue); for (let i = 0; i < 7; i++) s.poly(starPath(188 + i * 37, 262, 13, 6), C.cream); for (let i = 0; i < 10; i++) s.disc(186 + i * 25.5, 292, 13, C.gold, 9); }, 9);
    const rider = piece(s => {
      s.poly([[258, 374], [342, 374], [356, 478], [244, 478]], C.silver); s.poly([[286, 374], [314, 374], [318, 478], [282, 478]], C.gold);
      for (const x of [256, 344]) s.disc(x, 382, 22, C.pale, 16); s.disc(300, 338, 30, C.skin, 34);
      s.poly([[268, 326], [274, 298], [300, 312], [326, 298], [332, 326]], C.gold); s.poly(starPath(300, 292, 17, 8), C.white);
      s.disc(289, 340, 4, C.dark); s.disc(311, 340, 4, C.dark);
      arm(s, [342, 390], [392, 430], C.silver, 20); s.line([[392, 450], [392, 344]], C.gold, 9); s.disc(392, 340, 10, C.pale);
    }, 9);
    const sphinx = (x, body, cloth) => piece(s => {
      s.disc(x, 742, 66, body, 40); s.disc(x, 678, 30, body, 36);
      s.poly([[x - 30, 660], [x - 54, 732], [x - 26, 724], [x - 22, 668]], cloth); s.poly([[x + 30, 660], [x + 54, 732], [x + 26, 724], [x + 22, 668]], cloth); s.poly([[x - 32, 660], [x, 632], [x + 32, 660]], cloth);
      for (const d of [-1, 1]) { s.disc(x + d * 11, 674, 4, body === C.dark ? C.pale : C.dark); s.line([[x + d * 26, 764], [x + d * 26, 800]], body, 24); }
    }, 12);
    const white = sphinx(186, C.cream, C.deepBlue), black = sphinx(414, C.dark, C.gold);
    return (g, u) => {
      for (let i = 0; i < 34; i++) twinkle(g, rnd(i) * 600, 130 + rnd(i + 9) * 220, 3 + 3 * Math.max(0, Math.sin(u * 3 + i)), C.cream);
      g.drawImage(city, 0, 0); g.drawImage(ground, 0, 0);
      const aligned = smooth((u - 1.7) / .5), going = smooth((u - 2.2) / .5);
      // the road streams towards us once the chariot moves
      for (let i = 0; i < 7; i++) { const p = ((u * .7 * going + i / 7) % 1) ** 2, y = 620 + p * 280; fill(g, [[297 - p * 8, y], [303 + p * 8, y], [303 + p * 12, y + 10 + p * 40], [297 - p * 12, y + 10 + p * 40]], C.cream); }
      const roll = back((u - .5) / 1.0), bump = Math.sin(u * 17) * 2 * going;
      g.save(); g.translate(300, 640); const size = lerp(.3, 1, clamp(roll)); g.scale(size, size); g.translate(-300, -640 + bump); g.globalAlpha *= clamp((u - .4) / .3);
      g.drawImage(car, 0, 0); g.drawImage(rider, 0, 0); g.drawImage(canopy, 0, Math.sin(u * 2.4) * 2);
      for (const x of [176, 424]) {
        dot(g, x, 650, 64, C.dark); dot(g, x, 650, 46, C.gold);
        for (let i = 0; i < 4; i++) { const a = i * .785 + u * (1 + going * 6) * (x < 300 ? -1 : 1); stroke(g, [[x - Math.cos(a) * 46, 650 - Math.sin(a) * 46], [x + Math.cos(a) * 46, 650 + Math.sin(a) * 46]], C.dark, 7); }
        dot(g, x, 650, 13, C.pale);
      }
      g.restore();
      for (const [img, x, dir, d] of [[white, 186, -1, .9], [black, 414, 1, 1.1]]) {
        const up = back((u - d) / .5); if (u < d) continue;
        const pull = (1 - aligned) * (1 + Math.sin(u * 11 + dir) * .25);
        put(g, img, { px: x, py: 800, x: dir * 36 * pull, y: (1 - up) * 240 - Math.abs(Math.sin(u * 7 + dir)) * 6 * going, a: dir * .28 * pull });
      }
      motes(g, u, { n: 22, colours: [C.stone, C.cream], speed: 90, sway: 40, size: 9, top: 700, bottom: 880, alpha: going * .8 });
    };
  },
});

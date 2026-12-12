// XI Justice: the scales swing to one side and the other, and come to rest level.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#7d1630', '#9c1f38', '#c2602a'], bannerAt: 3.3, settleAt: 4.4,
  sounds: [[0.1, 'unfold'], [1.2, 'thunk', .3], [1.9, 'thunk', .5], [2.5, 'thunk', .7], [3.1, 'chime', [523, 784, 1047]]],
  bursts: [[3.1, 300, 300, [C.pale, C.white]]], flashes: [3.1],
  build() {
    const hall = piece(s => { s.poly([[0, 180], [600, 180], [600, 560], [0, 560]], '#5a1028'); for (let x = 20; x < 600; x += 80) s.poly([[x, 180], [x + 34, 180], [x + 30, 560], [x + 4, 560]], '#6f1530'); s.poly([[0, 760], [600, 760], [600, 900], [0, 900]], C.stone); }, 9);
    const pillars = piece(s => { for (const x of [66, 534]) { s.poly([[x - 36, 220], [x + 36, 220], [x + 36, 770], [x - 36, 770]], C.stone); s.disc(x, 220, 54, C.grey, 20); s.disc(x, 770, 54, C.grey, 20); for (const d of [-16, 16]) s.line([[x + d, 250], [x + d, 740]], C.grey, 6); } }, 14);
    const judge = piece(s => {
      s.poly([[180, 330], [420, 330], [440, 760], [160, 760]], '#8d8578');
      s.poly([[252, 420], [348, 420], [410, 772], [190, 772]], C.red); s.poly([[280, 420], [320, 420], [330, 772], [270, 772]], C.green);
      s.line([[266, 520], [334, 520]], C.gold, 12);
      s.disc(300, 378, 37, C.skin, 43); s.poly([[262, 374], [268, 336], [332, 336], [338, 374], [354, 460], [328, 440], [324, 366], [276, 366], [272, 440], [246, 460]], C.wheat);
      s.disc(286, 380, 4, C.dark); s.disc(314, 380, 4, C.dark); s.line([[289, 402], [311, 402]], '#a4545a', 4);
      s.poly([[258, 344], [258, 296], [278, 314], [300, 286], [322, 314], [342, 296], [342, 344]], C.gold); s.disc(300, 326, 10, C.sky);
    }, 12);
    const sword = piece(s => { arm(s, [262, 440], [172, 494], C.red, 28); s.poly([[160, 480], [160, 250], [172, 214], [184, 250], [184, 480]], C.silver); s.line([[172, 250], [172, 474]], C.white, 4); s.line([[138, 486], [206, 486]], C.gold, 13); s.line([[172, 492], [172, 536]], C.wood, 15); s.disc(172, 540, 11, C.gold); }, 10);
    const holding = piece(s => arm(s, [338, 440], [430, 450], C.red, 28), 9);
    const feather = piece(s => { s.poly([[388, 600], [398, 566], [424, 540], [450, 536], [444, 564], [424, 588]], C.white); s.line([[380, 612], [444, 540]], C.stone, 4); }, 5);
    const heart = piece(s => { s.disc(420, 566, 17, C.red); s.disc(446, 566, 17, C.red); s.poly([[404, 573], [462, 573], [433, 606]], C.red); }, 5);
    return (g, u) => {
      g.drawImage(hall, 0, 0);
      rays(g, 300, 320, u * .06, `rgba(255,220,160,${.12 * smooth((u - 3) / .5)})`, 12);
      const up = ease(u / .8);
      g.drawImage(pillars, 0, (1 - up) * 640); g.save(); g.translate(0, (1 - up) * 560);
      g.drawImage(judge, 0, 0);
      put(g, sword, { px: 262, py: 440, a: lerp(2.2, 0, back((u - .7) / .6)) }); g.drawImage(holding, 0, 0);
      // the beam swings less and less until it is perfectly level
      const t = Math.max(0, u - .9), tilt = u < .9 ? .42 : (u < 3.1 ? .42 * Math.cos(t * 3.4) * (1 - t / 2.2) : Math.sin(u * 2) * .012);
      const hx = 430, hy = 450, reach = 96;
      stroke(g, [[hx, hy - 26], [hx, hy + 8]], C.gold, 8); dot(g, hx, hy - 30, 9, C.pale);
      const ends = [-1, 1].map(d => [hx + d * reach * Math.cos(tilt), hy + d * reach * Math.sin(tilt)]);
      stroke(g, ends, C.gold, 10);
      ends.forEach(([x, y], i) => {
        stroke(g, [[x - 42, y + 112], [x, y], [x + 42, y + 112]], C.pale, 4); dot(g, x, y, 8, C.pale);
        fill(g, [[x - 50, y + 112], [x + 50, y + 112], [x + 30, y + 136], [x - 30, y + 136]], C.gold);
        g.drawImage(i ? feather : heart, x - 433 + (i ? 14 : 0), y - 500);
      });
      g.restore();
      const even = back((u - 3.1) / .5);
      if (u > 3.1) { glow(g, 430, 470, 150 * even, '#fff6b0', .7); stroke(g, [[430 - 140 * even, 450], [430 + 140 * even, 450]], 'rgba(255,255,255,.5)', 3); }
      motes(g, u, { n: 22, colours: [C.pale], speed: -18, size: 3.5, alpha: smooth((u - 3) / .6) });
    };
  },
});

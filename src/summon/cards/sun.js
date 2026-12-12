// XIX The Sun: a child rides out on a white horse under a sun that fills the sky.
import { C, story, piece, person, arm, wing, cloudShape, starPath, ringPath, glow, rays, fill, stroke, dot, twinkle, flame, motes } from '../scene';
import { clamp, ease, smooth, back, lerp, rnd, put } from '../paper';

export const create = story({
  sky: ['#4fb4e8', '#8fd4f0', '#f7e08a'], bannerAt: 2.6, settleAt: 3.8,
  sounds: [[0.1, 'unfold'], [0.6, 'chime', [523, 659, 784]], [1.4, 'chime', [659, 784, 1047]], [2.2, 'slam']],
  bursts: [[2.2, 300, 330, [C.pale, C.red, C.white, '#f2b45a']]], flashes: [2.2],
  build() {
    const wall = piece(s => { s.poly([[0, 610], [600, 610], [600, 700], [0, 700]], C.stone); for (let y = 622; y < 700; y += 26) { s.line([[0, y], [600, y]], C.grey, 4); for (let x = (y % 52) * 1.5; x < 600; x += 76) s.line([[x, y], [x, y + 26]], C.grey, 4); } s.poly([[0, 694], [600, 694], [600, 900], [0, 900]], C.green); }, 11);
    const flower = piece(s => { s.line([[300, 450], [300, 620]], C.green, 12); s.disc(272, 540, 26, C.green, 12); s.disc(330, 506, 26, C.green, 12); s.poly(starPath(300, 444, 58, 14), C.gold); s.poly(starPath(300, 444, 44, 12, .26), C.pale); s.disc(300, 444, 24, C.brown); for (let i = 0; i < 6; i++) s.disc(300 + Math.cos(i * 1.047) * 11, 444 + Math.sin(i * 1.047) * 11, 4, C.wood); }, 9);
    const horse = piece(s => {
      s.disc(312, 690, 96, C.white, 54); for (const [x, y] of [[250, 720], [286, 730], [354, 730], [388, 718]]) s.line([[x, y], [x - 6, 804]], C.white, 19);
      s.poly([[236, 686], [186, 588], [232, 572], [290, 660]], C.white); s.disc(190, 590, 40, C.white, 27); s.poly([[204, 570], [218, 532], [230, 576]], C.white); s.poly([[224, 570], [278, 648], [244, 632], [262, 672]], C.stone);
      s.disc(178, 586, 5, C.dark); s.line([[402, 676], [446, 724], [436, 790]], C.stone, 24);
    }, 12);
    const child = piece(s => {
      s.poly([[286, 562], [346, 562], [358, 658], [276, 658]], C.white); s.line([[292, 648], [258, 696]], C.skin, 17); s.line([[340, 648], [362, 700]], C.skin, 17);
      s.disc(316, 522, 36, C.skin, 39); s.poly([[280, 518], [286, 484], [316, 470], [348, 486], [354, 522], [336, 500], [296, 502]], C.pale);
      for (let i = 0; i < 7; i++) { const x = 286 + i * 10, y = 492 - Math.sin(i / 6 * 3.14) * 16; s.disc(x, y, 9, i % 2 ? C.red : C.gold); }
      s.disc(303, 524, 4, C.dark); s.disc(329, 524, 4, C.dark); s.line([[303, 540], [316, 550], [329, 540]], '#a4545a', 5);
      arm(s, [288, 580], [226, 524], C.white, 20); arm(s, [342, 578], [392, 506], C.white, 20); s.line([[392, 560], [392, 390]], C.wood, 9);
    }, 10);
    return (g, u) => {
      const rise = back((u - .1) / 1.1), sy = lerp(700, 288, rise), burst = smooth((u - 2.2) / .3);
      rays(g, 300, sy, u * .2, `rgba(255,235,120,${.3 + .2 * burst})`, 12);
      glow(g, 300, sy, 260, '#fff6b0');
      const pulse = 1 + Math.sin(u * 2.4) * .04;
      fill(g, starPath(300, sy, (172 + 18 * burst) * pulse, 16, u * .1), '#f2b45a'); fill(g, starPath(300, sy, 146 * pulse, 16, -u * .14 + .2), C.gold); dot(g, 300, sy, 96, C.pale);
      for (const x of [266, 334]) dot(g, x, sy - 16, 9, C.dark);
      stroke(g, ringPath(300, sy + 6, 42, 30, .35, 2.8), C.dark, 7); for (const x of [242, 358]) dot(g, x, sy + 16, 13, '#f29a6a', 8);
      g.drawImage(wall, 0, 0);
      // sunflowers pop up and keep turning their faces
      [[50, 0], [132, 60], [468, 50], [552, -6]].forEach(([x, drop], i) => { const t = back((u - .8 - i * .2) / .6); if (u > .8 + i * .2) put(g, flower, { px: 300, py: 620, x: x - 300, y: 40 + drop, sx: t, sy: t, a: Math.sin(u * 1.7 + i) * .09 }); });
      const ride = ease((u - .9) / 1.4), trot = -Math.abs(Math.sin(u * (ride < 1 ? 9 : 4))) * (ride < 1 ? 18 : 8);
      g.save(); g.translate(lerp(-470, 0, ride), trot);
      g.drawImage(horse, 0, 0); g.drawImage(child, 0, 0);
      const wave = i => Math.sin(u * 5 - i * .8) * (3 + i * 3.4), edge = Array.from({ length: 8 }, (_, i) => i);
      fill(g, [...edge.map(i => [396 + i * 22, 390 + i * 3 + wave(i)]), ...edge.reverse().map(i => [396 + i * 22, 470 - i * 4 + wave(i)])], C.red);
      g.restore();
      motes(g, u, { n: 30, colours: [C.white, C.pale, '#f2b45a'], speed: -30, sway: 26, size: 5, shape: 'star', alpha: smooth((u - 2.2) / .6) });
    };
  },
});
